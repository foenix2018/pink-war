import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {moveInArena,ArenaGame} from '../dist/game-logic.js';
import {NETWORK_DOOR_ASSET,createM14NetworkDoors,networkDoorPositions} from '../dist/m14-admin-doors.js';
const room=L.ROOMS.find(r=>r.id==='locks'),doors=networkDoorPositions(room);
test('all four doors leave a traversable aisle on both sides, for both characters',()=>{
 assert.equal(doors.length,4);
 const cols=L.buildCollisions();
 for(const {x,z,y,nx,nz,face} of doors){
  const found=cols.filter(c=>c.id?.startsWith('m14-locks-'+face+'-'));
  assert.equal(found.length,4);
  for(const id of ['ghju','lylu'])for(const side of [-1,1]){
   const g=new ArenaGame(cols,()=>.4,L.createTraversal(),id),p=g.player;
   p.x=x+nx*side*1.6;p.z=z+nz*side*1.6;p.elevation=y;
   for(let i=0;i<34;i++)moveInArena(p,-nx*side*.1,-nz*side*.1,.46,cols);
   assert.ok(((x-p.x)*nx+(z-p.z)*nz)*side>1.3,face+' / '+side);
   assert.equal(g.surfaceHeight(p.x,p.z,0,y+.04),y);
  }
  assert.ok(found.filter(d=>d.id.includes('-jamb-')).every(c=>Math.hypot(c.x-x,c.z-z)>4.8));
 }
});
test('network doors reuse a bounded Blender mesh with native fallback and disposal',async()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(NETWORK_DOOR_ASSET)).buffer;
 const a=createM14NetworkDoors(T,root,mats,room,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);
 const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,5);assert.equal(s.doors,4);
 assert.ok(s.triangles<2500&&s.bytes<27000);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.y>=room.height-.001&&b.max.y<=room.height+room.h+.001);
 assert.ok(b.max.z-room.z<room.d/2+.68&&room.z-b.min.z<room.d/2+.68);
 a.dispose();assert.equal(root.children.length,0);
 const m=createM14NetworkDoors(T,root,mats,room,{fetchImpl:async()=>({ok:false})});
 assert.equal(await m.ready,false);assert.equal(m.stats().mode,'native');m.dispose();
});
