import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {runAssetTasks,createAssetLimiter,nearestResidentTask} from '../dist/aegis-load-budget.js';
import {createRefugeLife,REFUGE_CROWD_STAFF,AEGIS_EXTRA_SEATS,refugeResidentBodyId} from '../dist/aegis-refuge-life.js';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
const flush=()=>new Promise(r=>setImmediate(r));
test('mobile RD and N07 phases keep peak complete decode tasks ≤2, preserve results and optional failure semantics',async()=>{
 let active=0,peak=0;const work=Array.from({length:9},(_,i)=>async()=>{active++;peak=Math.max(peak,active);await flush();active--;return i;});
 const out=await runAssetTasks(work,{limit:2,pause:flush});assert.equal(peak,2);assert.deepEqual(out,[0,1,2,3,4,5,6,7,8]);
 peak=0;assert.deepEqual(await runAssetTasks(work),out);assert.equal(peak,9,'desktop keeps old eager throughput');
 const err=Error('optional');const got=await runAssetTasks([async()=>1,async()=>{throw err;},async()=>3],{limit:2,settled:true,pause:flush});assert.deepEqual(got,[{status:'fulfilled',value:1},{status:'rejected',reason:err},{status:'fulfilled',value:3}]);
 await assert.rejects(runAssetTasks([async()=>{throw err;},async()=>1,async()=>2],{limit:2,pause:flush}),err);
});
test('wardrobe limiter serializes real image/GLB requests at two, even across concurrent actors',async()=>{
 const budget=createAssetLimiter({limit:2,pause:flush});let active=0,peak=0;
 const work=Array.from({length:12},(_,i)=>budget.run(async()=>{active++;peak=Math.max(peak,active);await flush();active--;return i;}));
 assert.deepEqual(await Promise.all(work),Array.from({length:12},(_,i)=>i));await flush();assert.equal(peak,2);assert.equal(budget.stats().peak,2);assert.equal(budget.stats().done,12);
});
test('resident loading priorities follow actual current position and do not load remote floors',()=>{
 const player={x:0,z:0,elevation:0};const people=[{id:'far',x:80,y:0,z:0},{id:'otherfloor',x:0,y:8,z:0},{id:'near',x:5,y:0,z:0},{id:'closer',x:2,y:0,z:0},{id:'not-present',x:0,y:0,z:0}];
 const pose=p=>p.id==='not-present'?null:p;assert.equal(nearestResidentTask(people,pose,player).id,'closer');assert.equal(nearestResidentTask(people.slice(0,2),pose,player),null);
 people[3].x=20;assert.equal(nearestResidentTask(people,pose,player).id,'near');
});
test('compact actual refuge leaves animated mannequin visible while one nearby resident body is loading',async()=>{
 const root=new T.Group();const requested=[];let resolveBody=null;
 const scene=new T.Group();for(const id of new Set([...Object.values(REFUGE_CROWD_STAFF),...AEGIS_EXTRA_SEATS.map(a=>a.variant)])){const body=new T.Group();body.name=id;scene.add(body);for(const k of ['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'])body.add(Object.assign(new T.Group(),{name:id+'_'+k}));}
 const life=createRefugeLife(T,root,{low:true,now:()=>new Date(2096,0,2,10,0),loadCrowd:async()=>({scene}),loadFeatured:async()=>{throw Error('fixture featured unavailable');},loadHumans:ids=>{requested.push(ids);return new Promise(r=>{resolveBody=r;});}});
 const staff=REFUGE_STAFF.find(s=>s.id==='canteen-operator-a'),near={x:staff.x,z:staff.z,elevation:staff.y};life.update(1,near);await flush();
 life.update(2,near);await flush();assert.equal(requested.length,1);assert.equal(requested[0].length,1);assert.equal(life.stats().humanLoad.active,1);assert.equal(life.stats().humanLoad.peak,1);
 for(let t=2.1;t<4;t+=.1)life.update(t,near);
 assert.equal(requested.length,1,'no additional body starts while current promise unresolved');
 const fallback=root.getObjectByName('AEGIS / canteen-operator-a');assert.ok(fallback?.visible,'resident remains present while real actor is pending');
 resolveBody({clips:new Map(),bodies:[]});await flush();life.update(5,near);assert.equal(life.stats().humanLoad.failures,1);assert.ok(fallback.visible,'failed body retains mannequin');life.dispose();
});
