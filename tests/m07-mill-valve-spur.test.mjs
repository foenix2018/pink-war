import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight,waterAt} from '../dist/foret.js';
import {buildCollisions,createTraversal,OBJECTIVE_STATIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {MILL_AQUEDUCT_ROUTE,createMillValveCurve,createMillApproachGround,planMillValveStones,millValveApronClear,millApproachDistance} from '../dist/m07-mill-aqueduct-link.js';
test('the spur goes through the actual masonry gap, in both directions',()=>{
 const curve=createMillValveCurve(T),colliders=buildCollisions(),walk=createTraversal();
 for(const reverse of [false,true]){
  const points=curve.getSpacedPoints(90);if(reverse)points.reverse();
  const p={x:points[0].x,z:points[0].z,elevation:0,grounded:true};
  for(const q of points){p.elevation=walk.height(p.x,p.z);moveInArena(p,q.x-p.x,q.z-p.z,.55,colliders);
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.03);assert.ok(terrainHeight(q.x,q.z)-waterAt(q.x,q.z)>.30);
  }
  assert.ok(points.some(p=>p.x>11.8&&p.x<14.2&&p.z>=-23.4&&p.z<=-22.6));
 }
 const face=OBJECTIVE_STATIONS.find(x=>x.id==='vanne');assert.deepEqual([face.x,face.z,face.yaw],[8.55,-23.42,Math.PI]);
});
test('threshold stones are imperceptibly low and bedded; foliage stays off the spur',()=>{
 const curve=createMillValveCurve(T),g=createMillApproachGround(T,curve,terrainHeight,{spur:true,low:true});
 const positions=g.attributes.position;assert.ok(g.index.count/3<500);
 for(let i=0;i<positions.count;i++){
  const floor=terrainHeight(positions.getX(i),positions.getZ(i));assert.ok(Math.abs(positions.getY(i)-floor-.043)<.00001);assert.ok(g.attributes.normal.getY(i)>.40);
 }
 for(const q of curve.getSpacedPoints(35))assert.ok(millValveApronClear(q.x,q.z));
 const stones=planMillValveStones(curve,terrainHeight,waterAt,{low:true});assert.equal(stones.length,12);
 for(const p of stones)assert.ok(p.top-p.bed<=.073&&p.base<p.bed&&p.bed>p.water+.06);
 assert.ok(!millValveApronClear(8.55,-23.42));
});
test('one square root, same planar route distance',()=>{
 const old=(x,z)=>{let d=Infinity;
 for(let i=1;i<MILL_AQUEDUCT_ROUTE.length;i++){
  const [a,b]=[MILL_AQUEDUCT_ROUTE[i-1],MILL_AQUEDUCT_ROUTE[i]],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  d=Math.min(d,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));
 }return d;};
 for(let i=0;i<1024;i++){const x=11+((i*71)%257)/256*16,z=-54+((i*163)%347)/346*36;assert.ok(Math.abs(millApproachDistance(x,z)-old(x,z))<1e-12);}
});
