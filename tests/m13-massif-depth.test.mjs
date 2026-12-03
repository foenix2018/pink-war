import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,DECKS,ANNEXES,RAMPS} from '../dist/m13-layout.js';
import {MASSIF_SKY,massifRidgeGeometry,massifFacadePlan,underdeckSupports,paintMassifDepth} from '../dist/m13-massif-depth.js';
test('rock pillars and crests are entirely outside the built routes',()=>{
 const g=massifRidgeGeometry(T),p=g.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok([...DECKS,...ANNEXES,...RAMPS].every(f=>x<f.x1||x>f.x2||z<f.z1||z>f.z2));
 }
 assert.ok(g.index.count<2400);g.dispose();
});
test('every cladding segment fits one real wall and every appui is tied to a deck',()=>{
 for(const b of massifFacadePlan({compact:true})){
  const r=WALLS.find(w=>w.id===b.wall);assert.ok(r);
  assert.ok(Math.abs(b.centre)+b.span*.5<=(b.along?r.w:r.d)/2);
 }
 for(const s of underdeckSupports()){
  const f=[...DECKS,...ANNEXES].find(a=>a.id===s.id);assert.ok(f);
  assert.equal(s.y,f.height);assert.ok(s.x>f.x1&&s.x<f.x2);assert.equal(s.z,f.z2);
 }
});
test('geometry only: all static details are counted and the sky is compact',()=>{
 let parts=0;const hit=()=>parts++;const s=paintMassifDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.parts,parts);assert.ok(s.facadeBays>55&&s.supports>28);assert.equal(s.roofVents,6);
 const b=readFileSync(new URL('../dist/'+MASSIF_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});
