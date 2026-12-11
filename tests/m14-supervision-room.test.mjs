import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {PINK_SUPERVISION_DESK,pinkSupervisionCollisions} from '../dist/m14-supervision-room.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('operator desk hugs the north wall and both characters retain the west-to-rack aisle',()=>{
 const room=L.chapterSpaces().shelters.find(s=>s.room==='pink'),wall=L.chapterSpaces().walls.find(w=>w.id==='s14-pink-0-side-a');
 assert.ok(Math.abs(PINK_SUPERVISION_DESK.z-.58-wall.z-wall.d/2)<.02);
 const cols=L.buildCollisions();
 for(const p of pinkSupervisionCollisions()){
  assert.ok(cols.some(c=>c.id===p.id));
  assert.ok(p.x-p.hx>room.x-room.w/2+.1&&p.x+p.hx<room.x+room.w/2-.1);
  assert.ok(p.z+p.hz<room.door.z-.8);
 }
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x-1.6,z:room.door.z,elevation:68});
  for(let i=0;i<64;i++)moveInArena(p,.1,0,.46,cols);
  assert.ok(p.x>123.5,id);assert.equal(g.surfaceHeight(p.x,p.z,0,68.01),68);
  for(let i=0;i<64;i++)moveInArena(p,-.1,0,.46,cols);
  assert.ok(p.x<room.door.x-1.4,id);
 }
});
test('operator workstation adds three displays to the shared optical state and keeps a bounded asset',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.operator.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'operator',PINK_SUPERVISION_DESK,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,9);assert.ok(s.triangles<5100&&s.bytes<56000);
 for(const [done,coupled,state] of [[false,false,'waiting'],[false,true,'coupled'],[true,true,'complete']]){
  a.setState(done,coupled,false);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);
 const b=createAdminDevice(T,root,mats,'operator',PINK_SUPERVISION_DESK,new T.Group(),{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native');b.dispose();
});
