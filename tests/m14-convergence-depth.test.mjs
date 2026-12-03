import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DECKS,RAMPS,WALLS} from '../dist/m14-layout.js';
import {CONVERGENCE_SKY,UPLAND_STATIONS,convergenceWallBays,paintConvergenceDepth} from '../dist/m14-convergence-depth.js';
test('convergence outskirts never border usable ground and sky stays lightweight',()=>{
 for(const a of UPLAND_STATIONS){
  assert.ok([...DECKS,...RAMPS].every(b=>a.x+a.hx*1.12<b.x1||a.x-a.hx*1.12>b.x2||a.z+a.hz*1.12<b.z1||a.z-a.hz*1.12>b.z2));
 }
 const b=readFileSync(new URL('../dist/'+CONVERGENCE_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});
test('new high facade bays end against existing spans, not their openings',()=>{
 for(const p of convergenceWallBays({compact:true})){
  assert.ok(WALLS.includes(p.a));
  assert.ok(Math.abs(p.centre)+p.width/2<=(p.along?p.a.w:p.a.d)/2+1e-8);
 }
});
test('convergence enhancement only adds static geometry',()=>{
 let parts=0;const hit=()=>parts++;const s=paintConvergenceDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.pieces,parts);assert.ok(s.wallBays>=75&&s.braces>=25);assert.equal(s.stations,6);assert.equal(s.collars,6);assert.equal(s.drains,14);
});
