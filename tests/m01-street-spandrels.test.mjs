import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LEVEL1_MAP} from '../dist/level1-layout.js';
import {addM01StreetSpandrels,m01StreetSpandrels} from '../dist/m01-street-spandrels.js';

test('spandrels are only anchored to solid headers and remain outside the interior',()=>{
 const rows=m01StreetSpandrels(LEVEL1_MAP.buildingParts);
 assert.ok(rows.length>=26&&rows.length<=42);
 assert.equal(new Set(rows.map(v=>v.id)).size,2);
 for(const {base:b,side,x0,y0,y1,z0,z1,rise} of rows){
  assert.ok(!b.window&&!b.slab);
  assert.ok(y0>6.5&&y0>b.y-b.h/2&&y1<b.y+b.h/2);
  assert.ok(z0>b.z-b.d/2&&z1<b.z+b.d/2);
  assert.ok(side*(x0-b.x)>.10&&rise<.8);
 }
});
test('folded street profiles use the existing material batches and a finite triangle budget',()=>{
 const rows=m01StreetSpandrels(LEVEL1_MAP.buildingParts);
 const group=[],materials={face:'stone',cap:'cap',underside:'shade'};
 const stats=addM01StreetSpandrels(T,rows,materials,(g,m)=>group.push({g,m}));
 assert.equal(stats.materials,3);
 assert.equal(stats.triangles,22*rows.length);
 assert.ok(stats.triangles<1000);
 for(const {g} of group){
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.95);
  g.dispose();
 }
});
