import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createMedicalCradles,MEDICAL_CRADLES as D} from '../dist/m00-medical-cradles.js';

const materials=()=>({...Object.fromEntries(['ceramic','dark','black','frame','steel','rubber','glass'].map(k=>[k,new T.MeshStandardMaterial()])),
 signals:[0xf68fba,0x88d7ff].map(emissive=>new T.MeshStandardMaterial({emissive,emissiveIntensity:.08}))});

for(const compact of [true,false]){
 test(`M00 phase cradles batch fixed hardware and leave the two sphere optics unobstructed (${compact?'mobile':'desktop'})`,()=>{
  const root=new T.Group(),M=materials(),unit=createMedicalCradles(T,root,M,{compact});
  const v=new T.Box3().setFromObject(unit.root);
  assert.ok(v.min.y>=-.008&&v.min.y<.006);
  assert.ok(v.max.y<D.maxHousingY+.013);
  assert.ok(v.min.x> -6.17&&v.max.x<6.17);
  assert.ok(v.min.z>-12.9&&v.max.z<D.front+.04);
  const stats=unit.stats();assert.equal(stats.indicators,2);
  assert.ok(stats.assemblies>=6&&stats.assemblies<=10);
  let faces=0;
  unit.root.traverse(m=>{assert.ok(!m.isLight);if(m.isMesh)faces+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});
  assert.ok(faces<15000,faces);
  root.updateMatrixWorld(true);
  for(const x of D.centres)for(const y of [1.88,2.1,2.33]){
   const ray=new T.Raycaster(new T.Vector3(x,y,D.front+2),new T.Vector3(0,0,-1),0,D.front+2-D.z-.08);
   assert.equal(ray.intersectObject(unit.root,true).length,0,[x,y]);
  }
  unit.signal(0);assert.deepEqual(M.signals.map(m=>m.emissiveIntensity),[.08,.08]);
  unit.signal(1);assert.ok(M.signals.every(m=>Math.abs(m.emissiveIntensity-.8)<1e-8));
  assert.deepEqual(M.signals.map(m=>m.emissive.getHex()),[0xf68fba,0x88d7ff]);
  unit.dispose();assert.equal(root.children.length,0);
 });
}
