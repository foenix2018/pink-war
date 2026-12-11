import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {LAB_PREP,preparationRoomCollisions} from '../dist/m14-preparation-room.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('the preparation furniture leaves the doorway and a working aisle, with no new scan',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-lab-1'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-preparation-')).length,preparationRoomCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x+1.6,z:room.door.z,elevation:32});
  for(let i=0;i<53;i++)moveInArena(p,-.1,0,.46,cols);
  assert.ok(p.x<room.door.x-3.5,id);
  for(let i=0;i<11;i++)moveInArena(p,0,-.1,.46,cols);
  assert.ok(p.z<room.door.z-.98,id);
  assert.equal(g.surfaceHeight(p.x,p.z,0,32.01),32);
  for(let i=0;i<11;i++)moveInArena(p,0,.1,.46,cols);
  for(let i=0;i<53;i++)moveInArena(p,.1,0,.46,cols);
  assert.ok(p.x>room.door.x+1.4,id);
 }
 assert.equal(L.HOLDS['lab-scan'],22);
});
test('prep hood loads with a separate transparent material and mirrors the existing scan state',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.prep.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'prep',LAB_PREP,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,7);assert.ok(s.triangles<4900&&s.bytes<57000);
 const glass=root.children[0].children.find(o=>o.material?.transparent&&!o.isInstancedMesh);
 assert.ok(glass);assert.equal(glass.material.depthWrite,false);assert.ok(glass.material.opacity<.35);
 for(const [done,ready,hold,state] of [[false,false,false,'waiting'],[false,true,false,'ready'],[false,true,true,'scanning'],[true,true,false,'complete']]){
  a.setState(done,ready,hold);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'prep',LAB_PREP,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
