import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {A3_FITOUT,A3_RAMP_LIGHTS} from '../dist/m01bis-a3-fitout-plan.js';
import {attachA3Fitout} from '../dist/m01bis-a3-fitout.js';
import {canOccupy,moveStation,stepStation,terraceHeight} from '../dist/m01bis-world.js';

test('le balisage suit la pente, les armoires reposent sur la dalle et restent légères',()=>{
 for(const low of [false,true]){
  const m=attachA3Fitout(T,new T.Group(),{low});m.updateMatrixWorld(true);
  for(const s of A3_FITOUT){
   const b=new T.Box3().setFromObject(m.getObjectByName(s.id));
   assert.ok(Math.abs(b.min.y-4.8)<.03,s.id);
   assert.ok(Math.max(s.x-b.min.x,b.max.x-s.x)<=s.hx+.002,s.id);
   assert.ok(Math.max(s.z-b.min.z,b.max.z-s.z)<=s.hz+.002,s.id);
  }
  const lamp=m.getObjectByName('Montée / balisage de rive').children.find(o=>o.material.emissiveIntensity>0&&o.material.emissive.r>0);
  assert.ok(lamp);
  for(const x of A3_RAMP_LIGHTS){
   const p=lamp.geometry.attributes.position,y=[];
   for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.112)y.push(p.getY(i));
   assert.ok(y.length&&y.every(n=>n>terraceHeight(x)+.15&&n<terraceHeight(x)+.24),x);
  }
  let meshes=0,tris=0;
  m.traverse(o=>{if(o.isMesh){meshes++;tris+=o.geometry.attributes.position.count/3;}});
  assert.ok(meshes<=14&&tris<(low?5100:7500),[meshes,tris]);
 }
});
test('la montée, le pupitre A3 et la descente restent accessibles',()=>{
 const flags=[true,true,true,true,true,true,true,true,true,true];
 for(const s of A3_FITOUT)assert.equal(canOccupy(s.x,s.z,.29,...flags),false,s.id);
 const p={x:83.32,z:-92.35};let stage=16;
 for(const [x,z] of [[87.2,-92.35],[96.4,-92.35],[107.6,-92.35],[115.7,-92.35],[115.72,-97.21]]){
  moveStation(p,x-p.x,z-p.z,...flags);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
  stage=stepStation(stage,p);
 }
 assert.equal(stage,17);assert.equal(stepStation(stage,p,true),18);
 for(const [x,z] of [[115.70,-93.89],[118.50,-92.2],[118.55,-86.71],[118.55,-85.10]]){
  moveStation(p,x-p.x,z-p.z,...flags);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
 }
});
test('les grilles de prise d’air sont fixées en façade sans avancer dans l’ouverture de la cabine',()=>{
 const root=attachA3Fitout(T,new T.Group(),{low:true});root.updateMatrixWorld(true);
 const fitout=root.getObjectByName('Prise d’air et larmier de la cabine A3');
 assert.ok(fitout?.children.length<=3);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(fitout,true);
 assert.ok(ray([118.8,6.45,-94.5],[0,0,-1],.8).length);
 assert.equal(ray([115.61,6.30,-94.15],[0,0,-1],1.3).length,0);
 assert.ok(ray([115.61,7.53,-94.43],[0,0,-1],.7).length);
});
