import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {MACHINES} from '../dist/m17-layout.js';
import {rallyHardwarePlan,createRallyHardware} from '../dist/m17-rally-hardware.js';

test('speaker supports follow the original uprights and lamps touch the roof beam',()=>{
 const f=MACHINES.find(v=>v.id==='feature'),p=rallyHardwarePlan(f);
 assert.equal(p.horns.length,2);assert.equal(p.lamps.length,5);
 for(const h of p.horns){
  assert.equal(h.mast[0],f.x+h.side*2.6);
  assert.equal(h.mast[2],f.z);
  assert.ok(Math.hypot(...h.throat.map((v,i)=>v-h.mast[i]))<.68);
 }
 for(const light of p.lamps){
  assert.ok(Math.abs(light.x-f.x)<2.10);
  assert.ok(Math.abs(light.attachmentY-(f.y+4.48-.16))<.01);
  assert.ok(light.y>f.y+4.2&&Math.abs(light.z-(f.z+1.98))<.03);
 }
});

test('both profiles use batched physical hardware and add no lights or bodies',()=>{
 const f=MACHINES.find(v=>v.id==='feature'),steel=new T.MeshStandardMaterial();
 for(const compact of [false,true]){
  const root=new T.Group(),model=createRallyHardware(T,root,{steel},f,{compact});
  const group=root.children[0],b=new T.Box3().setFromObject(root,true);
  assert.equal(group.children.length,4);assert.ok(group.children.every(o=>o.isMesh));
  assert.ok(model.stats().triangles<1700);
  assert.ok(b.min.x>f.x-f.w/2&&b.max.x<f.x+f.w/2);
  assert.ok(b.min.z>f.z-f.d/2&&b.max.z<f.z+f.d/2);
  model.dispose();assert.equal(root.children.length,0);
 }
 steel.dispose();
});
