import test from 'node:test';
import assert from 'node:assert/strict';
import {height} from '../dist/m19bis-layout.js';
import {FRONT_PATH, BUNKERS, segmentDistance} from '../dist/m19bis-front-plan.js';
import {trenchDrainagePlan,buildFrontDrainage} from '../dist/m19bis-front-drainage.js';
import * as T from '../dist/vendor/three.webgpu.min.js';

test('runoff pieces stay off the walkable centre and clear of bunker doors',()=>{
 const plan=trenchDrainagePlan(height);
 assert.equal(plan.length,4);
 for(const {rows} of plan)for(const {x,z,width} of rows){
  assert.ok(segmentDistance(x,z,FRONT_PATH)-width/2>1.92);
  for(const b of BUNKERS)assert.ok(Math.abs(x-b.x)>b.opening/2+1.2||Math.abs(z-b.z-b.hd)>2);
 }
});
test('drainage surface is a low, terrain-following native two-mesh assembly',()=>{
 const group=new T.Group();
 const info=buildFrontDrainage(T,group,height,new T.MeshStandardMaterial());
 assert.equal(group.children.length,2);
 assert.equal(info.grilles,4);assert.ok(info.triangles<3000);
 for(const mesh of group.children){
  const vs=mesh.geometry.attributes.position;
  for(let i=0;i<vs.count;i++){
   const ground=height(vs.getX(i),vs.getZ(i)),diff=vs.getY(i)-ground;
   assert.ok(diff>.018&&diff<.062,'surface did not follow terrain height');
  }
 }
});
