import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LEVEL1_MAP} from '../dist/level1-layout.js';
import {planM01RescueMarquee,attachM01RescueMarquee} from '../dist/m01-rescue-marquee.js';
test('the clinic canopy anchors to the existing lintel and its two masonry shoulders',()=>{
 const p=planM01RescueMarquee(LEVEL1_MAP.courtyardParts);
 assert.ok(p.x>p.header.x&&p.x<p.header.x+p.header.w/2);
 assert.ok(p.rows.every(r=>r.reach<=4.05&&r.h>4.29));
 assert.ok(p.rows[0].z<p.header.z-p.header.d/2&&p.rows.at(-1).z>p.header.z+p.header.d/2);
});
test('folded projection is open below the doorway and within five render batches',()=>{
 const m=Object.fromEntries(['roof','metal','dark','edge','signal'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=planM01RescueMarquee(LEVEL1_MAP.courtyardParts),g=[];
 const stats=attachM01RescueMarquee(T,r,m,(geo,mat)=>g.push(geo));
 assert.equal(stats.roofs,1);assert.equal(stats.braces,3);assert.ok(stats.triangles<145&&g.length<=5);
 const clear=r.header.y-r.header.h/2;
 for(const geo of g){
  geo.computeBoundingBox();assert.ok(geo.boundingBox.min.y>clear);
  assert.ok(geo.attributes.normal.array.every(Number.isFinite));
  geo.dispose();
 }
});
