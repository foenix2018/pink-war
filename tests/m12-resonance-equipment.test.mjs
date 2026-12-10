import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createResonanceEquipment,RESONANCE_EQUIPMENT_MODEL} from '../dist/m12-resonance-equipment.js';
import {RESONANCE_BAYS,bayPoint,bayCollisionSpec} from '../dist/m12-resonance-bays.js';

test('Blender carts touch the deck, the optical modules are seated, and the original aisles stay empty',async()=>{
 const root=new T.Group(),steel=new T.MeshStandardMaterial(),file=await readFile(RESONANCE_EQUIPMENT_MODEL);
 const equipment=createResonanceEquipment(T,root,{steel},{fetchImpl:async()=>new Response(file)});
 equipment.setActive(true);await equipment.ready;
 const stats=equipment.stats();assert.equal(stats.mode,'blender');
 assert.equal(stats.batches,6);assert.ok(stats.triangles<7600&&stats.bytes<112000);
 assert.ok(equipment.group.children.some(o=>o.name.endsWith('cyan')&&o.material.emissiveIntensity===.92));
 root.updateMatrixWorld(true);
 const [triage,optics]=RESONANCE_BAYS;
 const hits=(b,u,h,v,d,near=0,far=3)=>new T.Raycaster(new T.Vector3(...bayPoint(b,u,h,v)),new T.Vector3(...d),near,far).intersectObject(root,true);
 for(const u of [-1.03,1.03])for(const v of [-1.36,.30]){
  const wheel=hits(triage,u+.264,.004,v+.15,[-1,0,0],0,.31);
  assert.ok(wheel.length,'the wheel bottoms have real geometry, not floating feet');
 }
 for(const u of [-1.02,0,1.02]){
  const lens=hits(optics,u,1.265,.01,[1,0,0],0,1.9);
  assert.ok(lens[0]?.object.name.endsWith('cyan'),'lens is visible and not clipped by its housing');
  assert.ok(hits(optics,u,1.14,-1.47,[0,-1,0],0,.16).length,'modules sit on the bench top');
 }
 for(const b of RESONANCE_BAYS)assert.equal(hits(b,0,1.05,2.1,[-b.facing,0,0],0,2.19).length,0);
 assert.equal(bayCollisionSpec(triage).filter(e=>e.id==='brancard').length,2);
 equipment.dispose();assert.equal(root.children.length,0);steel.dispose();
});

test('missing Blender asset retains a lightweight native equipment set',async()=>{
 const group=new T.Group(),steel=new T.MeshStandardMaterial();
 const equipment=createResonanceEquipment(T,group,{steel},{fetchImpl:async()=>new Response(null,{status:404})});
 await equipment.ready;assert.equal(equipment.stats().mode,'native');assert.ok(equipment.stats().triangles>0);
 equipment.dispose();assert.equal(group.children.length,0);steel.dispose();
});
