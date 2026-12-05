import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CIVIC_BLOCK} from '../dist/m13-civic-block.js';
import {m13WalkwayCanopies,attachM13WalkwayCanopy} from '../dist/m13-walkway-canopies.js';
test('the three sculpted shelters stay above the existing posts and outside the shops',()=>{
 const p=m13WalkwayCanopies(CIVIC_BLOCK.y);
 assert.deepEqual(p.map(x=>x.x),[-67.8,-42.8,-6.76]);
 for(const x of p){
  assert.ok(x.z1<65.3&&x.z2>70.6&&x.z2<71);
  assert.ok(x.top.every(([u,y])=>Math.abs(u-x.x)<=1.036&&y>CIVIC_BLOCK.y+3.19));
 }
 assert.equal(new Set(p.map(x=>x.finish)).size,3);
});
test('folded walkway roofs are closed and fit existing material batches',()=>{
 const t=m13WalkwayCanopies(CIVIC_BLOCK.y),M={ochre:'ochre',verde:'verde',rail:'rail'};
 const n=t.reduce((a,x)=>a+attachM13WalkwayCanopy(T,x,{M,p(m,x,y,z,w,h,d,g){
  assert.ok(m);assert.ok(g.attributes.normal.array.every(Number.isFinite));
 }}),0);
 assert.equal(n,84);
});
