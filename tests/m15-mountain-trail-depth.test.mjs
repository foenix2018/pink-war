import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groundSample} from '../dist/m15-layout.js';
import {PINK_MASSIF_SKY,clearMountainShoulder,trailShoulders,trailScreeTintPlan,paintMountainTrailDepth} from '../dist/m15-mountain-trail-depth.js';
test('all four M15 trails have density without entering any trail or ready-made floor',()=>{
 for(const compact of [false,true]){
  const p=trailShoulders({compact});
  assert.equal(new Set(p.map(x=>x.id)).size,4);assert.ok(p.length>=35);
  for(const s of p){assert.ok(clearMountainShoulder(s.x,s.z));assert.equal(s.y,groundSample(s.x,s.z));}
 }
});
test('M15 near-scene detail only emits geometry and uses a compact panorama',()=>{
 let parts=0;const hit=()=>parts++;const s=paintMountainTrailDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.parts,parts);assert.ok(s.wallBays>=130);assert.equal(s.gutters,16);assert.ok(parts<2400);
 const b=readFileSync(new URL('../dist/'+PINK_MASSIF_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});

test('scree coloring is attached to each shoulder but never recolors the walked route',()=>{
 const compact=true,shade=trailScreeTintPlan({compact}),sample=trailShoulders({compact})[0],base=[.31,.32,.29];
 assert.deepEqual(shade(sample.x,sample.z,base,true),base);
 assert.ok(shade(sample.x,sample.z,base,false)[0]>base[0]);
 assert.deepEqual(shade(-300,350,base,false),base);
});
