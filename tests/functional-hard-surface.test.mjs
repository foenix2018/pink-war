import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFunctionalProp,FUNCTIONAL_KINDS} from '../dist/functional-props.js';
for(const kind of ['crate-stack','pipe-rack','jersey-barrier','cable-reel','industrial-press','casting-mould','security-barricade','signal-monolith','stabilizer']){
 test(kind+' has constructed geometry rather than a placeholder',()=>{
  assert.ok(FUNCTIONAL_KINDS.includes(kind));
  const M={steel:new T.MeshStandardMaterial(),wood:new T.MeshStandardMaterial(),paintedMetal:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial(),yellow:new T.MeshStandardMaterial(),rubber:new T.MeshStandardMaterial()};
  for(const low of [false,true]){
   const root=createFunctionalProp(T,kind,{w:2,d:1.6,h:1.4,low,M});
   root.updateMatrixWorld(true);let vertices=0,meshes=0;
   root.traverse(o=>{if(o.isMesh){vertices+=o.geometry.attributes.position.count;meshes++;}});
   assert.ok(meshes>1&&vertices>100);
   const bounds=new T.Box3().setFromObject(root);
   assert.ok(!bounds.isEmpty());assert.ok(bounds.max.y<=1.5&&bounds.min.y>=-.06);
   assert.ok(bounds.max.x<=1.10&&bounds.min.x>=-1.10);
   assert.ok(bounds.max.z<=.9&&bounds.min.z>=-.9);
  }
 });
}
