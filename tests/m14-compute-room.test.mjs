import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {COMPUTE_ROOM,OLD_COMPUTE_FURNITURE,computeRoomCollisions} from '../dist/m14-compute-room.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('compute banks frame rather than block the aisle from the doorway to the rear monitor',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-locks-1'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith(OLD_COMPUTE_FURNITURE)).length,0);
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-compute-')).length,computeRoomCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x,z:room.door.z-1.6,elevation:44});
  for(let i=0;i<72;i++)moveInArena(p,0,.1,.46,cols);
  assert.ok(p.z>room.door.z+5.4,id);
  assert.equal(g.surfaceHeight(p.x,p.z,0,44.01),44);
  for(let i=0;i<72;i++)moveInArena(p,0,-.1,.46,cols);
  assert.ok(p.z<room.door.z-1.4,id);
 }
});
test('both compute profiles load independently and display any combination of isolated channels',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const stats=[];
 for(const compact of [false,true]){
  const spec=ADMIN_DEVICES.compute,url=compact?spec.small:spec.asset,bytes=Uint8Array.from(await readFile(url)).buffer;
  const a=createAdminDevice(T,root,mats,'compute',COMPUTE_ROOM,fallback,{compact,fetchImpl:async request=>{assert.equal(request,url);return {ok:true,arrayBuffer:async()=>bytes};}});
  assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
  for(let i=0;i<=7;i++){a.setState(false,false,i);assert.equal(a.stats().state,'channels-'+i);}
  stats.push(a.stats());a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 }
 assert.equal(stats[0].batches,6);assert.ok(stats[1].bytes<stats[0].bytes&&stats[1].triangles<stats[0].triangles);
 const b=createAdminDevice(T,root,mats,'compute',COMPUTE_ROOM,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
