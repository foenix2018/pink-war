import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m19-layout.js';
import {coreRoomDoor} from '../dist/m19-core-fixtures.js';
import {planM19RelayButtresses,attachM19RelayButtresses} from '../dist/m19-relay-buttresses.js';
test('each of the three relay entrances retains the original full passage',()=>{
 const plans=planM19RelayButtresses(ROOMS,WALLS);
 assert.equal(plans.length,6);
 assert.equal(new Set(plans.map(p=>p.room.id)).size,3);
 for(const p of plans){
  const {housing}=coreRoomDoor(p.room);
  for(const u of [-4,0,4]) {
   const [x,y,z]=p.local(u,3,0);
   assert.ok(Math.hypot(x-housing.x,z-housing.z)>housing.w/2);
   assert.ok(y>p.wall.y+2);
  }
  assert.equal(p.curve[0][1],0);
  assert.equal(p.curve.at(-1)[1],0);
 }
});
test('folded shoulders use five shared materials without changes to the layout',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['steel','dark','concrete','paint','ceramic'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM19RelayButtresses(T,root,ROOMS,WALLS,M);
 assert.deepEqual(p.stats,{buttresses:6,triangles:240,batches:5});
 assert.equal(p.skip.size,6);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
