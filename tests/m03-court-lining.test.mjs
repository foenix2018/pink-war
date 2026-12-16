import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03CourtLining} from '../dist/m03-court-lining.js';
test('the finishing parts stay within the existing hut shell or above both openings',()=>{
 let full=0;
 for(const compact of [false,true]){
  const root=makeM03CourtLining(T,{compact});
  assert.equal(root.children.length,3);
  const p=new T.Vector3();let tris=0;
  for(const {geometry} of root.children){
   const a=geometry.getAttribute('position');tris+=geometry.index.count/3;
   for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i);if(p.x>43)assert.ok(p.y>2.9);}
  }
  if(compact)assert.ok(tris<full);else full=tris;
  assert.ok(tris<600);
 }
});
