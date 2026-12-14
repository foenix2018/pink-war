import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SERVICE_COOLER as C,SERVICE_APRON as P,serviceCoolerDatum,serviceCoolerCollider,serviceApronPlan,isServiceApron,serviceApronGrade} from '../dist/m07-service-annex.js';
import {terrainHeight} from '../dist/foret.js';
import {createTraversal,buildCollisions} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('Blender condenser cabinet fits the separate grounded pad and retains the actual pipe outlets',()=>{
 const b=readFileSync(new URL('../dist/assets/m07-service/condenseur-veille.glb',import.meta.url));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.match(j.asset.generator,/Blender/);
 assert.equal(j.materials.length,5);assert.ok(b.length<300000);
 assert.ok(j.materials.some(m=>m.name.includes('Galvanisé')));
 const datum=serviceCoolerDatum(terrainHeight);
 for(const [x,z] of datum.rim){
  assert.ok(isServiceApron(x,z));
  assert.ok(datum.top>terrainHeight(x,z)+.1);
 }
 const col=serviceCoolerCollider(terrainHeight);
 assert.ok(col.y<terrainHeight(C.x,C.z)&&col.top>terrainHeight(C.x,C.z)+1.55);
 assert.ok(col.x-col.hx>38.7); // no part of the old shutter's width is blocked
 assert.ok(P.x2<43.7&&P.z2===-5.18); // no overlap with main parvis or court
});
test('the doorway approach is continuous and crossing the court stays possible',()=>{
 const obs=buildCollisions(),walk=createTraversal(),g=serviceApronPlan();
 const overlap=(a,b)=>Math.min(a.x2,b.x2)>Math.max(a.x1,b.x1)+1e-6&&Math.min(a.z2,b.z2)>Math.max(a.z1,b.z1)+1e-6;
 assert.ok(g.tiles.length===8&&g.tiles.every(t=>!overlap(t,g.drain)));
 assert.ok(obs.some(o=>o.id==='m07-condenseur-veille'));
 const paths=[[[31.10,-4.55],[36.4,-4.55],[36.4,-6.76]],[[36.40,-5.38],[42.08,-5.38],[43.9,-6.15]]];
 for(const path of paths)for(const route of [path,[...path].reverse()]){
  const p={x:route[0][0],z:route[0][1],elevation:3.8,grounded:true};
  for(let i=1;i<route.length;i++){
   const [ax,az]=route[i-1],[bx,bz]=route[i];
   for(let j=1;j<=48;j++){
    const x=ax+(bx-ax)*j/48,z=az+(bz-az)*j/48;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.1,`finite route: ${x},${z}`);
   }
  }
 }
});

test('the loading ramp meets the real shutter threshold and grades out into the old courtyard',()=>{
 const y=z=>terrainHeight(36.4,z);
 assert.ok(Math.abs(y(-7.99)+.032-3.80)<.025);
 assert.ok(Math.abs(y(-4.18)-3.20)<.003);
 for(let z=-7.99;z<-4.20;z+=.04)assert.ok(Math.abs((y(z+.04)-y(z))/.04)<.21);
 assert.equal(serviceApronGrade(42.4,-7.99,3.2),3.2);
 assert.equal(serviceApronGrade(52.19,-18.80,3.8),3.8);
});

test('paving and inlaid drainage are clipped to the rendered terrain triangles',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {geometryServiceDeck}=await import('../dist/m07-service-annex.js');
 const {bankSurfaceSampler}=await import('../dist/m07-cascade-bank.js');
 const terrain={geometry:new T.PlaneGeometry(12,6,8,4).rotateX(-Math.PI/2).translate(37,0,-6.2)};
 const p=terrain.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));
 const surface=bankSurfaceSampler(terrain);
 const q=geometryServiceDeck(T,terrain,P,.032).attributes.position;
 assert.ok(q.count>70);
 for(let i=0;i<q.count;i+=3){
  const x=(q.getX(i)+q.getX(i+1)+q.getX(i+2))/3,z=(q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/3;
  const y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3;
  assert.ok(Math.abs(y-surface(x,z)-.032)<.00001);
 }
});
