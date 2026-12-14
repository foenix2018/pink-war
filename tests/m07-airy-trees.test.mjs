import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM07AiryTree,m07SkirtSampler} from '../dist/m07-airy-trees.js';
import {createM07ProcGeometry} from '../dist/m07-proctree.js';
import {M07_CANOPY_RADIUS} from '../dist/m07-forest-visibility.js';
import {readFileSync} from 'node:fs';
test('tree silhouettes stay inside existing clearances, with fewer triangles in playable LODs',()=>{
 for(const species of ['sapin','hetre']){
  let prev=Infinity;
  for(const lod of ['near','mid','far']){
   const g=createM07AiryTree(T,species,lod),p=g.attributes.position;
   assert.ok(g.index.count<prev);
   prev=g.index.count;
   assert.ok(g.boundingBox.min.y<-.2&&Math.abs(g.boundingBox.max.y-(species==='sapin'?10.7:8.55))<.75);
   assert.deepEqual(g.groups.map(g=>g.materialIndex),[0,1]);
   assert.equal(g.groups[1].start+g.groups[1].count,g.index.count);
   assert.ok(g.attributes.normal.array.every(Number.isFinite));
   for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=M07_CANOPY_RADIUS[species]);
   if(lod!=='far')assert.ok(g.index.count<=.35*createM07ProcGeometry(T,species,lod).index.count);
  }
  assert.ok(readFileSync(new URL('../dist/assets/m07-proctree/'+species+'-ramilles.webp',import.meta.url)).length<48_000);
 }
});
test('outer trees are anchored to the interpolated slope, not an imaginary height',()=>{
 const y=m07SkirtSampler([0,5,0,10,9,0,0,7,10,10,13,10],[0,1,2,1,3,2],3);
 assert.equal(y(0,0),5);assert.equal(y(10,10),13);
 assert.ok(Math.abs(y(1,1)-5.6)<1e-8);
 assert.ok(Math.abs(y(9,9)-12)<1e-8);
 assert.ok(Math.abs(y(5,5)-8)<1e-8);
 assert.equal(y(11,7),null);
});
