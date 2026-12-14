import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight} from '../dist/foret.js';
import {buildCollisions,createTraversal,ENCOUNTERS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {M07_DEADWOOD,m07DeadwoodCollisions,m07WoodlandLane,woodlandFloorGeometry} from '../dist/m07-first-woodland.js';

test('Blender logs have separate bark, split grain and moss, in a small mobile budget',()=>{
 let total=0;
 for(const site of M07_DEADWOOD){
  const b=readFileSync(new URL('../dist/assets/m07-deadwood/'+site.file+'.glb',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'glTF');total+=b.length;
  const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  assert.match(j.asset.generator,/Blender/);
  assert.equal(j.materials.length,3);assert.equal(j.meshes[0].primitives.length,3);
  assert.ok(j.meshes[0].primitives.every(p=>p.attributes.POSITION>=0&&p.indices>=0));
 }
 assert.ok(total<117000);
});
test('fallen timber collisions follow their true axes and leave the route open in either direction',()=>{
 const obs=buildCollisions(),walk=createTraversal(),sites=m07DeadwoodCollisions(terrainHeight);
 for(let i=0;i<sites.length;i++){
  const p=sites[i],s=M07_DEADWOOD[i],dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1];
  assert.ok(Math.abs(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))<.0001);
  assert.ok(obs.some(o=>o.id===p.id));
  const path=ENCOUNTERS.rondesSousBois.units[0].patrolRoute.points;
  for(let j=0;j<path.length;j++){
   const a=path[j],b=path[(j+1)%path.length];
   for(let t=0;t<=1;t+=.05){
    const x=a[0]+(b[0]-a[0])*t-p.x,z=a[1]+(b[1]-a[1])*t-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    assert.ok(Math.abs(x*c-z*s)>p.hx+.85||Math.abs(x*s+z*c)>p.hz+.85);
   }
  }
 }
 for(const sign of [-1,1]){
  const a=sign>0?51.1:72.6,b=sign>0?72.6:51.1,p={x:m07WoodlandLane(a).x,z:a,grounded:true,elevation:0};
  for(let z=a;sign*z<=sign*b;z+=.085*sign){
   const {x}=m07WoodlandLane(z);p.elevation=walk.height(p.x,p.z);
   moveInArena(p,x-p.x,z-p.z,.55,obs);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.105,JSON.stringify({p,z,x}));
  }
 }
});
test('the forest tread follows existing ground and fades at both connections',()=>{
 for(const low of [false,true]){
  const g=woodlandFloorGeometry(T,terrainHeight,{low}),p=g.attributes.position,c=g.attributes.color;
  assert.ok(g.index.count/3<=2000);
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)-terrainHeight(p.getX(i),p.getZ(i));
   assert.ok(h>.0349&&h<.0351);
   if(i<9||i>=p.count-9)assert.ok(c.getW(i)<.001);
  }
  g.dispose();
 }
});
