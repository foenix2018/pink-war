import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {MACHINES,INTERACTIONS} from '../dist/m18-layout.js';
import {createHelixNeuralStack,NEURAL_STACK_LAYERS} from '../dist/m18-neural-stack.js';

test('the HELIX plates and supports stay inside the authored shaft and use no lamps',()=>{
 const f=MACHINES.find(v=>v.id==='feature');
 const steel=new T.MeshStandardMaterial();
 for(const compact of [false,true]){
  const root=new T.Group(),model=createHelixNeuralStack(T,root,{steel},f,{compact});
  const b=new T.Box3().setFromObject(root,true);
  assert.ok(b.min.x>f.x-f.w/2&&b.max.x<f.x+f.w/2);
  assert.ok(b.min.z>f.z-f.d/2&&b.max.z<f.z+f.d/2);
  assert.ok(b.min.y>=f.y+.94&&b.max.y<f.y+4.5);
  assert.equal(model.stats().layers,4);assert.equal(root.children[0].children.length,5);
  assert.ok(root.children[0].children.every(o=>o.isMesh));
  assert.ok(model.stats().triangles<3000);
  model.setIsolated(true);assert.equal(model.stats().isolated,true);
  model.setIsolated(false);assert.equal(model.stats().isolated,false);
  model.dispose();assert.equal(root.children.length,0);
 }
 assert.ok(INTERACTIONS.some(p=>p.id==='wave-b'));
 for(let i=1;i<NEURAL_STACK_LAYERS.length;i++)assert.ok(NEURAL_STACK_LAYERS[i].y>NEURAL_STACK_LAYERS[i-1].y+.45);
 steel.dispose();
});
