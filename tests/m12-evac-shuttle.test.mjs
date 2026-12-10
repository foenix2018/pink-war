import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM12Shuttle,SHUTTLE_MODEL} from '../dist/m12-evac-shuttle.js';
import {SHUTTLE,m12ShuttleColliders} from '../dist/m12-evac-shuttle-plan.js';
import {buildCollisions,floorAt,nearRoute,INTERACTIONS} from '../dist/m12-layout.js';
test('the C-07R has true grounded landing feet, a solid medical bay, and no footprint across the evacuation path',async()=>{
 const root=new T.Group(),mats={steel:new T.MeshStandardMaterial()};
 const buffer=await readFile(SHUTTLE_MODEL);
 const plane=createM12Shuttle(T,root,mats,{fetchImpl:async()=>new Response(buffer)});
 await plane.ready;const stats=plane.stats();
 assert.equal(stats.mode,'blender');assert.equal(stats.batches,6);assert.ok(stats.triangles<5500&&stats.bytes<70000);
 root.updateMatrixWorld(true);
 const {x,y,z}=SHUTTLE;
 assert.equal(floorAt(x,z),y);
 const solids=buildCollisions(),parts=m12ShuttleColliders();
 for(const p of parts){
  assert.ok(solids.some(c=>c.kind===p.kind&&c.x===p.x&&c.z===p.z));
  assert.ok(!nearRoute(p.x,p.z,y,3.4+Math.hypot(p.hx,p.hz)));
 }
 for(const s of [-1,1])for(const v of [-2.27,2.23]){
  const hits=new T.Raycaster(new T.Vector3(x+s*1.48,y+.17,z+v),new T.Vector3(0,-1,0),0,.2)
   .intersectObject(root,true);
  assert.ok(hits.some(h=>Math.abs(h.point.y-y-.124)<.006));
 }
 assert.ok(new T.Raycaster(new T.Vector3(x,y+1.58,z+5),new T.Vector3(0,0,-1),0,1.4)
  .intersectObject(root,true).length);
 const extraction=INTERACTIONS.find(e=>e.id==='extraction');
 assert.ok(Math.hypot(extraction.x-x,extraction.z-z)>7);
 plane.dispose();assert.equal(root.children.length,0);
});
test('failed loading preserves a recognisable shuttle silhouette, instead of an invisible obstacle',async()=>{
 const root=new T.Group();const plane=createM12Shuttle(T,root,{steel:new T.MeshStandardMaterial()},
  {fetchImpl:async()=>new Response(null,{status:404})});
 await plane.ready;assert.equal(plane.stats().mode,'native');assert.ok(plane.stats().batches>=8);
 plane.dispose();assert.equal(root.children.length,0);
});
