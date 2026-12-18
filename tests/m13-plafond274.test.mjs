import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS} from '../dist/m13-layout.js';
import {labCeilingFixtures} from '../dist/m13-mounted-signs.js';
import {archivesCeilingPlan,createArchivesCeiling274} from '../dist/m13-plafond274.js';

const room=ROOMS.find(r=>r.id==='archives');
for(const compact of [true,false]){
 test('Archives ceiling: physical anchoring, no interference and two batches ('+(compact?'mobile':'standard')+')',async()=>{
  const root=new T.Group();
  const mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
  const a=createArchivesCeiling274(T,root,room,8,mats,{compact,fetchImpl:async url=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(url)).buffer})});
  assert.equal(await a.ready,true);
  const old=labCeilingFixtures(room,8).filter(p=>p.x!==room.x).length*12;
  assert.equal(a.stats().batches,2);
  if(compact)assert.ok(a.stats().triangles<old);
  assert.ok(a.stats().bytes<10000);
  const sites=archivesCeilingPlan(room,8);
  assert.ok(sites.every(s=>s.y===16&&Math.abs(s.x-room.x)===7));
  let anchored=false;root.traverse(o=>{if(!o.isInstancedMesh)return;
   o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
   assert.ok(min.y>-.42&&max.y<.04);anchored||=max.y>=.030;
   assert.ok(max.x<.675&&min.x>-.675&&max.z<10.54&&min.z>-10.54);
   for(const s of sites)assert.ok(WALLS.filter(w=>w.id.startsWith('archives')).every(w=>Math.abs(s.x-w.x)>w.w/2+.66||Math.abs(s.z-w.z)>w.d/2+10.54));
  });assert.ok(anchored);
  a.dispose();assert.equal(root.children.length,0);
 });
}
test('Original solid mounts remain available when the Blender file fails to load',async()=>{
 const root=new T.Group(),mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 const a=createArchivesCeiling274(T,root,room,8,mats,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');assert.ok(a.stats().triangles>0);
 a.dispose();assert.equal(root.children.length,0);
});
