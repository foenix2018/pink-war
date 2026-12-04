import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,STAIRS,HEIGHTS,createTraversal} from '../dist/ligne9-layout.js';
import {m05EntrancePlan,buildM05StationEnvelope} from '../dist/m05-station-envelope.js';
const r=ROOMS.find(r=>r.id==='escalier');
test('the curved canopy attaches at shaft walls and leaves the entire approach clear',()=>{
 const p=m05EntrancePlan(r);assert.ok(p.rear>r.z1&&p.front<-89);
 assert.ok(p.braces.every(x=>Math.abs(x)-.10>STAIRS[0].halfWidth));
 assert.ok(p.yMin-HEIGHTS.rue>2.8);
 assert.ok(Math.max(...p.rib.map(a=>a[1]))>r.ceiling);
 assert.equal(createTraversal().height(0,STAIRS[0].topZ),HEIGHTS.rue);
});
test('the portal uses one rust frame batch and curved faces',()=>{
 const M=Object.fromEntries(['metroGlazing','rust','dark','plate'].map(key=>[key,new T.MeshStandardMaterial()]));
 const root=new T.Group(),quads=[];
 const stats=buildM05StationEnvelope(T,r,{M,quad:(...v)=>quads.push(v),piece:()=>{},add:o=>root.add(o),low:true});
 assert.equal(stats.ribs,4);assert.equal(root.children.length,1);
 assert.ok(root.children[0].geometry.index.count/3+quads.length*2<610);
 assert.ok(quads.filter(([m])=>m===M.metroGlazing).length===10);
});
