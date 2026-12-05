import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CITADEL,citadelFoundations,createOrdreCitadel} from '../dist/m19-citadel.js';
import {citadelShoulderPlan} from '../dist/m19-citadel-shoulders.js';

test('eight shoulders anchor to the four foundations; full centre passage width is preserved',()=>{
 const p=citadelShoulderPlan(CITADEL,citadelFoundations);
 assert.equal(p.length,8);
 for(const o of p){
  const end=citadelFoundations.find(f=>Math.abs(f.x-o.x)<f.w/2&&Math.abs(f.z+f.d/2-o.z+.26)<1e-8);
  assert.ok(end);
  assert.ok(o.y<CITADEL.foundationBase+end.h&&o.y>CITADEL.ground+1.9);
  assert.ok(o.section.every(([x,h])=>Math.abs(o.x+x-CITADEL.x)>CITADEL.passage/2+.5&&h>=0));
  assert.ok(o.section.every(([x])=>Math.abs(o.x+x-end.x)<end.w/2));
  assert.ok(o.z-o.depth/2<end.z+end.d/2);
 }
});

test('the eight shoulders are included in the existing citadel material grouping',()=>{
 const scene=new T.Scene(),citadel=createOrdreCitadel(T,scene,{compact:true});
 const r=citadel.stats();
 assert.equal(r.shoulders,8);assert.equal(r.passage,19);
 assert.equal(r.foundations,4);assert.equal(r.crowns,3);
 citadel.dispose();assert.equal(scene.children.length,0);
});
