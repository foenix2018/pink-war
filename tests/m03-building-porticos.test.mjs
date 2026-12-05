import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m03PorticoPlan,buildM03BuildingPorticos} from '../dist/m03-building-porticos.js';
test('the depot and factory get different silhouettes with full door clearance',()=>{
 const plans=m03PorticoPlan();assert.deepEqual(plans.map(p=>p.roof.length),[6,7]);
 for(const p of plans){
  assert.ok(p.brackets.every(x=>Math.abs(x)-.22>p.doorWidth*.5));
  assert.ok(Math.min(...p.roof.map(([,y])=>y))+(p.id==='usine'?.64:-.53)-.195>p.doorHeight);
 }
});
test('folded panels and braced attachments emit only valid batched geometry',()=>{
 const part=Object.fromEntries(['clad','inner','dark','steel','trafo','white'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),r=buildM03BuildingPorticos(T,root,{M:part,low:true});
 assert.equal(r.members.length,2);assert.ok(r.batches<=5);
 let faces=0;
 root.traverse(o=>{if(o.isMesh){faces+=o.geometry.attributes.position.count/3;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));}});
 assert.ok(faces>100&&faces<450,faces);
});
