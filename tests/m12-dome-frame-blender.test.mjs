import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createDomeFrame,DOME_FRAME_MODEL} from '../dist/m12-dome-frame.js';
import {domeFrameSupports,FRAME_GRID,frameNode} from '../dist/m12-dome-frame-plan.js';
import {buildCollisions,floorAt,nearRoute} from '../dist/m12-layout.js';

test('Blender canopy is batched, grounded, and leaves egress lanes unobstructed',async()=>{
 const root=new T.Group(),mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 const buffer=await readFile(DOME_FRAME_MODEL);
 const frame=createDomeFrame(T,root,mats,{nearRoute,fetchImpl:async()=>new Response(buffer)});
 await frame.ready;
 const stats=frame.stats();
 assert.equal(stats.mode,'blender');assert.equal(stats.batches,4);assert.ok(stats.triangles<8000);assert.ok(stats.bytes<140000);
 root.updateMatrixWorld(true);
 const shapes=buildCollisions().filter(x=>x.kind==='pilier du dôme de Résonance');
 assert.equal(shapes.length,domeFrameSupports(nearRoute).length);assert.ok(shapes.length>=6);
 for(const [at,i] of domeFrameSupports(nearRoute).entries()){
  const [x,y,z]=frameNode(i,FRAME_GRID.rings),collider=shapes[at];
  assert.ok(!nearRoute(x,z,16,5.2));
  assert.equal(floorAt(x,z),collider.y);assert.equal(collider.height,y-collider.y+.12);
  const hits=new T.Raycaster(new T.Vector3(x-.36,16.75,z),new T.Vector3(1,0,0),0,.72).intersectObject(root,true);
  assert.ok(hits.some(h=>Math.abs(h.point.x-x)<collider.hx), 'solid pillar within collider');
 }
 frame.dispose();assert.equal(root.children.length,0);
});
test('failed export loads a single native batch instead of leaving invisible supports',async()=>{
 const root=new T.Group(),mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 const frame=createDomeFrame(T,root,mats,{nearRoute,fetchImpl:async()=>new Response(null,{status:404})});
 await frame.ready;assert.equal(frame.stats().mode,'native');assert.equal(frame.stats().batches,1);
 frame.dispose();assert.equal(root.children.length,0);
});
