import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight,waterAt} from '../dist/foret.js';
import {bankLane,bankLaneContains,bankSurfaceSampler,planCascadeBank,makeBankTrail} from '../dist/m07-cascade-bank.js';
import {moveInArena} from '../dist/game-logic.js';
import {buildCollisions,createTraversal} from '../dist/m07-layout.js';

function setup(low){
 const seg=low?140:220,g=new T.PlaneGeometry(200,200,seg,seg).rotateX(-Math.PI/2),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));
 const terrain=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
 return {terrain,surface:bankSurfaceSampler(terrain)};
}

test('berm joins the cave threshold, remaining drivable without interacting or stepping in water',()=>{
 const walk=createTraversal(),collisions=buildCollisions();
 for(const sign of [-1,1]){
  const start=sign===1?-66.18:-56.42,end=sign===1?-56.42:-66.18;
  const p={x:bankLane(start).x,z:start,grounded:true,elevation:0};
  for(let z=start;sign*z<=sign*end;z+=.075*sign){
   const lane=bankLane(z);p.elevation=walk.height(p.x,p.z);
   moveInArena(p,lane.x-p.x,z-p.z,.55,collisions);
   assert.ok(Math.hypot(p.x-lane.x,p.z-z)<.09);
   assert.ok(walk.height(p.x,p.z)>waterAt(p.x,p.z)+.06);
  }
 }
});
test('sampled trail follows real rendered triangles in both quality grids',()=>{
 for(const low of [true,false]){
  const {terrain,surface}=setup(low),ray=new T.Raycaster(),g=makeBankTrail(T,surface,{low}),p=g.attributes.position;
  assert.ok(g.index.count/3<=1100);
  for(let i=3;i<p.count;i+=35){
   const x=p.getX(i),z=p.getZ(i);
   ray.set(new T.Vector3(x,50,z),new T.Vector3(0,-1,0));
   const [actual]=ray.intersectObject(terrain,false);
   assert.ok(actual&&Math.abs(actual.point.y-surface(x,z))<.0002);
   assert.ok(Math.abs(p.getY(i)-actual.point.y)<.22);
  }
  assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite));
 }
});
test('the rock strata touch their slope footings, are varied, and leave the trail clear',()=>{
 for(const low of [true,false]){
  const {surface}=setup(low),rocks=planCascadeBank(surface,waterAt);
  assert.ok(rocks.length>=10&&rocks.length<=30);
  for(const r of rocks){
   assert.ok(r.base<surface(r.x,r.z)&&r.top>r.base);
   assert.ok(!bankLaneContains(r.x,r.z,Math.min(r.a,r.b)+.15));
  }
  assert.ok(new Set(rocks.map(r=>r.a)).size>=8);
 }
});
