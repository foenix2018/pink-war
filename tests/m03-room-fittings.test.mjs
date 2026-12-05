import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM03RoomFittings,M03_FITTINGS} from '../dist/m03-room-fittings.js';
test('independent scene objects are bounded around the six source fixtures without new floor occupancy',()=>{
 const scene=new T.Scene(),M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 const checks=createM03RoomFittings(T,scene,M,{low:true});
 assert.deepEqual(Object.keys(checks),Object.keys(M03_FITTINGS));
 for(const [key,count] of Object.entries(checks)){
  assert.ok(count>=2&&count<=6,key);
  const target=scene.children.find(g=>g.name.endsWith('/ '+key));
  const b=new T.Box3().setFromObject(target), [x,y,z]=M03_FITTINGS[key];
  assert.ok(b.min.x>=x-.8&&b.max.x<=x+.8,key);
  assert.ok(b.min.z>=z-.8&&b.max.z<=z+.8,key);
  assert.ok(b.min.y>(key==='annexeArchives'?.001:y-.28)&&b.max.y<y+.36,key);
 }
});
