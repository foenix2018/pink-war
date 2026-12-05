import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {addM01TriageDeskKit,TRIAGE_DESK_SURFACES} from '../dist/m01-triage-desk-kit.js';
test('triage kit attaches only to the actual verified desk models and stays on each top',()=>{
 const M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 const add=(a,replaced)=>addM01TriageDeskKit(T,a,M,{ceramic:M.ceramic,red:M.red,rubber:M.rubber,replaced});
 assert.equal(add(new Assembly(),new Set()),0);
 for(const desk of Object.values(TRIAGE_DESK_SURFACES)){
  const a=new Assembly(),g=new T.Group();
  assert.equal(add(a,new Set([desk.id])),1);a.build(g);
  const b=new T.Box3().setFromObject(g);
  assert.ok(b.min.x>desk.x-1.6&&b.max.x<desk.x+1.6);
  assert.ok(b.min.y>=desk.y-.002&&b.max.y<desk.y+.28);
  assert.ok(b.min.z>desk.z-.45&&b.max.z<desk.z+.45);
 }
});
