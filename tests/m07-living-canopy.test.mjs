import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM07Canopy,TREE_FOOT_RADIUS} from '../dist/m07-living-canopy.js';
import {scatter,terrainHeight} from '../dist/foret.js?v=m07-moulin-2';
import {buildCollisions} from '../dist/m07-layout.js';

test('new firs and beeches are spatial at every LOD, with bounded, progressively simpler meshes',()=>{
 for(const species of ['sapin','hetre']){
  let prev=7500;
  for(const [lod,budget] of [['near',7000],['mid',2100],['far',220]]){
   const g=createM07Canopy(T,species,lod),b=g.boundingBox,s=b.getSize(new T.Vector3()),n=g.index.count/3;
   assert.ok(n<prev && n<=budget,species+' '+lod+' '+n);prev=n;
   assert.ok(s.x>3&&s.z>3&&s.y>8 && b.min.y<0);
   assert.ok(g.attributes.color.array.every(Number.isFinite));
   assert.ok(g.attributes.normal.array.every(Number.isFinite));
  }
 }
});
test('new trees share the original grounded placements and keep existing collision clearance',()=>{
 const trees=scatter(42).trees;const byXZ=new Map(trees.map(t=>[t.x+':'+t.z,t]));
 assert.equal(trees.length,Math.floor(scatter(42,{fullCanopy:true}).trees.length/2));
 assert.equal(TREE_FOOT_RADIUS,.4);
 assert.ok(trees.every(t=>Math.abs(t.y+.1-terrainHeight(t.x,t.z))<1e-8));
 const trunks=buildCollisions().filter(x=>x.kind==='trunk');
 assert.ok(trunks.length>20);
 for(const t of trunks){
  const tree=byXZ.get(t.x+':'+t.z); assert.ok(tree);
  assert.equal(t.hx,TREE_FOOT_RADIUS*tree.s+.15);
  assert.equal(t.hz,t.hx);
 }
});
test('campaign and exploration no longer load the old trees or any camera-facing tree',()=>{
 const src=readFileSync(new URL('../dist/foret.js',import.meta.url),'utf8');
 assert.doesNotMatch(src,/m07-source-trees|imp-conifer|imp-broadleaf|const impostor/);
 assert.match(src,/skirt\(scene,terrain,\[sapins\[2\]\.geometry,hetres\[2\]\.geometry\]/);
});
