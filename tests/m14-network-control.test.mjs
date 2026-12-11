import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
const ids=['lock-a','lock-b','lock-c'], goals=ids.map(id=>L.INTERACTIONS.find(s=>s.id===id));
test('A/C are anchored to their machine and B to a solid wall',()=>{
 const supports=[L.PROPS.find(p=>p.id==='locks-prop--1--1'),L.WALLS.find(p=>p.id==='locks-n-1-1'),L.PROPS.find(p=>p.id==='locks-prop-1--1')];
 for(const [i,id] of ids.entries()){
  const s=L.OBJECTIVE_STATIONS.find(s=>s.id===id),p=supports[i];
  assert.ok(Math.abs(s.x-p.x)+.33<p.w/2);
  assert.ok(Math.abs(s.z-.288-(p.z+p.d/2))<.021);
  assert.equal(goals[i].z,s.z+1.25);
 }
});
test('all three isolators keep the fifteen-second holds off position and preserve their saves',()=>{
 const cols=L.buildCollisions();
 for(const characterId of ['ghju','lylu']){
  let value;const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(cols,()=>.4,L.createTraversal(),characterId);
  const make=()=>createM14Mission({game:g,characterId,storage,campaign:true});
  for(const [i,goal] of goals.entries()){
   const stage=L.INTERACTIONS.indexOf(goal);
   value=JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(s=>s.id)});
   const m=make();m.start({resume:true});
   const approach=({x,y,z})=>{
    for(let j=0;j<4600;j++){
     const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
     if(dist<.27&&Math.abs(g.player.elevation-y)<.27)return;
     const yaw=Math.atan2(-dx,-dz);
     g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
    }
    assert.fail(goal.id+' '+[x,y,z].join(','));
   };
   for(const p of L.GUIDES[stage].slice(1))approach(p);
   m.update();for(const e of g.enemies.filter(e=>e.m14Group))e.hp=0;
   assert.equal(m.interact()?.id,goal.id);assert.equal(m.hold.total,15);const started=g.time;
   approach({...goal,z:goal.z+3.6});assert.ok(g.player.z>goal.z+3);
   g.time=started+14.9;m.update();assert.equal(m.stageId,goal.id);
   for(const e of g.enemies.filter(e=>e.m14Group))e.hp=0;
   g.time+=.2;m.update();assert.equal(m.stageId,ids[i+1]??'lift');
   const next=make();next.start({resume:true});assert.ok(next.done.includes(goal.id));
  }
 }
});
test('Blender isolator is within budget, reflects real state and retains the native fallback',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['dark','steel','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.network.asset)).buffer;
 const opts={fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})};
 const p=L.OBJECTIVE_STATIONS.find(s=>s.id==='lock-c');
 const a=createAdminDevice(T,root,mats,'network',p,fallback,opts);
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 assert.equal(a.stats().batches,6);assert.ok(a.stats().bytes<10000&&a.stats().triangles<800);
 for(const [args,state] of [[[false,false,false],'waiting'],[[false,true,false],'ready'],[[false,false,true],'isolating'],[[true,false,false],'complete']]){
  a.setState(...args);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'network',p,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
