import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
const goal=L.INTERACTIONS.find(s=>s.id==='data-copy');
const station=L.OBJECTIVE_STATIONS.find(s=>s.id===goal.id);
test('the archive console has a solid wall behind it and GHJU and LYLU retain the 25s copy and checkpoint',()=>{
 const wall=L.WALLS.find(w=>w.id==='data-n-1-1');
 assert.ok(Math.abs(station.z-.35-wall.z-wall.d/2)<.00001);
 assert.ok(Math.abs(station.x-wall.x)+.62<wall.w/2);
 const cols=L.buildCollisions(),stage=L.INTERACTIONS.indexOf(goal);
 for(const characterId of ['ghju','lylu']){
  let value=JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(s=>s.id)});
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(cols,()=>.4,L.createTraversal(),characterId);
  const make=()=>createM14Mission({game:g,characterId,storage,campaign:true});
  const m=make();m.start({resume:true});
  for(let i=0;i<100&&g.player.x>goal.x;i++)moveInArena(g.player,-.10,0,.46,cols);
  for(let i=0;i<200&&g.player.z>goal.z;i++)moveInArena(g.player,0,-.10,.46,cols);
  assert.ok(Math.hypot(g.player.x-goal.x,g.player.z-goal.z)<.25);
  m.update();for(const e of g.enemies.filter(e=>e.m14Group===goal.id))e.hp=0;
  assert.equal(m.interact()?.id,goal.id);assert.equal(m.hold.total,25);
  for(let i=0;i<50;i++)moveInArena(g.player,0,.10,.46,cols);
  assert.ok(g.player.z>goal.z+3.5);
  g.time+=24;m.update();assert.equal(m.stageId,goal.id);
  for(const e of g.enemies.filter(e=>e.m14Group===goal.id))e.hp=0;
  g.time+=1.1;m.update();assert.equal(m.stageId,'lock-a');
  const next=make();next.start({resume:true});assert.ok(next.done.includes(goal.id));assert.equal(next.stageId,'lock-a');
 }
});
test('archive screen follows the mission state and independently falls back if its mesh is missing',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['dark','steel','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.archive.asset)).buffer;
 const opts={fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})};
 const a=createAdminDevice(T,root,mats,'archive',station,fallback,opts);
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 assert.equal(a.stats().batches,6);assert.ok(a.stats().bytes<14000&&a.stats().triangles<1300);
 for(const [args,state] of [[[false,false,false],'waiting'],[[false,true,false],'ready'],[[false,false,true],'copying'],[[true,false,false],'complete']]){
  a.setState(...args);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'archive',station,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
