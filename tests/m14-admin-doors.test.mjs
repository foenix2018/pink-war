import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {ADMIN_DOOR_ASSET,adminDoorPositions,adminDoorCollisions,createM14AdminDoors} from '../dist/m14-admin-doors.js';

const room=L.ROOMS.find(r=>r.id==='admin');
test('the four new physical frames keep both sides of the original openings traversable',()=>{
 const doors=adminDoorPositions(room),cols=L.buildCollisions();
 assert.equal(doors.length,4);assert.equal(adminDoorPositions(L.ROOMS.find(r=>r.id==='lab')).length,0);
 assert.equal(cols.filter(p=>p.id?.startsWith('m14-admin-')).length,16);
 for(const d of doors){
  for(const id of ['ghju','lylu']){
   for(const direction of [-1,1]){
    const g=new ArenaGame(cols,()=>.4,L.createTraversal(),id),p=g.player;
    p.x=d.x+d.nx*direction*1.6;p.z=d.z+d.nz*direction*1.6;p.elevation=d.y;
    for(let i=0;i<36;i++)moveInArena(p,-d.nx*direction*.10,-d.nz*direction*.10,.46,cols);
    assert.ok((d.x-p.x)*d.nx*direction+(d.z-p.z)*d.nz*direction>1.3,d.face+' / '+id);
   }
  }
 }
 assert.equal(adminDoorCollisions(room).filter(p=>p.y<23).length,8);
});
test('all four gates reuse one authored Blender geometry per material within budget',async()=>{
 const root=new T.Group();
 const mats=Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const buffer=Uint8Array.from(await readFile(ADMIN_DOOR_ASSET)).buffer;
 const a=createM14AdminDoors(T,root,mats,room,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);
 const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,5);
 assert.equal(s.doors,4);assert.ok(s.bytes<30000);assert.ok(s.triangles<2700);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.y>=room.height-.001&&b.max.y<=room.height+room.h+.001);
 assert.ok(b.min.x>=room.x-room.w/2-.74&&b.max.x<=room.x+room.w/2+.74);
 a.dispose();assert.equal(root.children.length,0);
 const fallback=createM14AdminDoors(T,root,mats,room,{fetchImpl:async()=>({ok:false})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');fallback.dispose();
});
