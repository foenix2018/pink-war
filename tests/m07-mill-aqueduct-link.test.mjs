import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight,waterAt} from '../dist/foret.js';
import {createMillApproachCurve,createMillApproachGround,planMillApproachStone,millApproachDistance} from '../dist/m07-mill-aqueduct-link.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('a dry connection circumnavigates the mill wall and passes through an actual aqueduct bay',()=>{
 const curve=createMillApproachCurve(T),colliders=buildCollisions(),walk=createTraversal();
 assert.ok(curve.getLength()>30&&curve.getLength()<45);
 for(const dir of [1,-1]){
  const points=curve.getSpacedPoints(342);
  if(dir<0)points.reverse();
  const a=points[0],p={x:a.x,z:a.z,grounded:true,elevation:0};
  for(const a of points){
   const h=walk.height(a.x,a.z);p.elevation=walk.height(p.x,p.z);
   moveInArena(p,a.x-p.x,a.z-p.z,.55,colliders);
   assert.ok(Math.hypot(p.x-a.x,p.z-a.z)<.10,JSON.stringify({p,a}));
   assert.ok(h>waterAt(a.x,a.z)+.075);
  }
  assert.ok(points.some(p=>p.x>22&&p.x<26&&p.z<-48.1&&p.z>-48.7));
 }
 const valve=INTERACTIONS.find(i=>i.id==='vanne');assert.equal(valve.x,8.55);assert.equal(valve.z,-24.8);
});
test('the approach follows the ground, with low irregular stones and free accotements',()=>{
 const curve=createMillApproachCurve(T),g=createMillApproachGround(T,curve,terrainHeight,{low:true}),p=g.attributes.position,n=g.attributes.normal;
 assert.ok(g.index.count/3<1700&&g.attributes.color.itemSize===4);
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)-terrainHeight(p.getX(i),p.getZ(i));assert.ok(y>.0349&&y<.0351);assert.ok(n.getY(i)>.40);
 }
 const plan=planMillApproachStone(curve,terrainHeight,waterAt,{low:true});
 assert.ok(plan.pavers.length>=15&&plan.rubble.length>=15);
 for(const p of plan.pavers)assert.ok(p.top-p.bed<.094&&p.base<p.bed);
 for(const p of plan.rubble)assert.ok(millApproachDistance(p.x,p.z)>1.50);
});
