import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {scatter,terrainHeight} from '../dist/foret.js';
import {createM07ProcGeometry,thinM07Trees} from '../dist/m07-proctree.js';
import {buildCollisions} from '../dist/m07-layout.js';

test('forest canopy is cut exactly in half; undergrowth, rocks and surviving anchors do not move',()=>{
 const full=scatter(42,{fullCanopy:true}),light=scatter(42),orig=new Map(full.trees.map(t=>[t.x+':'+t.z,t]));
 assert.equal(light.trees.length,Math.floor(full.trees.length/2));
 for(const k of ['rocks','ferns','grass'])assert.deepEqual(light[k],full[k]);
 for(const t of light.trees){
  assert.deepEqual(t,orig.get(t.x+':'+t.z));
  assert.ok(Math.abs(t.y+.1-terrainHeight(t.x,t.z))<1e-8);
 }
 assert.deepEqual(light.trees,scatter(42).trees);
 assert.deepEqual(thinM07Trees([5,2,3,4],n=>n),[5,4]);
});
test('collision map contains real trunks only, with no collision left on felled trees',()=>{
 const keys=new Set(scatter(42).trees.map(t=>t.x+':'+t.z));
 const trunks=buildCollisions().filter(x=>x.kind==='trunk');
 assert.ok(trunks.length>20);
 for(const t of trunks)assert.ok(keys.has(t.x+':'+t.z));
});
test('both ProcThreeTree species retain bark and foliage and have cheaper medium geometry',()=>{
 for(const species of ['sapin','hetre']){
  const n=createM07ProcGeometry(T,species,'near'),m=createM07ProcGeometry(T,species,'mid');
  for(const g of [n,m]){
   assert.deepEqual(g.groups.map(x=>x.materialIndex),[0,1]);
   assert.equal(g.groups[1].start+g.groups[1].count,g.index.count);
   assert.ok(g.attributes.normal.array.every(Number.isFinite));
   assert.ok(g.boundingBox.min.y<0&&g.boundingBox.max.y>8);
  }
  assert.ok(n.index.count<5400*3&&m.index.count<n.index.count);
 }
});
