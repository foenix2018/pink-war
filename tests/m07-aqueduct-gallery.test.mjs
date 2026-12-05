import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AQUEDUCTS,terrainHeight,waterAt} from '../dist/foret.js';
import {planM07AqueductGallery,attachM07AqueductGallery} from '../dist/m07-aqueduct-gallery.js';
test('the upper gallery uses exact ancient deck height and leaves the collapse unbridged',()=>{
 const a=AQUEDUCTS[0],p=planM07AqueductGallery(a,terrainHeight,waterAt);
 assert.deepEqual(p.runs.map(r=>[r.from,r.to]),[[0,a.gap-1],[a.gap+1,a.piers]]);
 assert.ok(p.top>6&&p.at(0,1.19,0)[1]===p.top+1.19);
 for(const r of p.runs)for(const i of r.arches)assert.ok(i>=r.from&&i+1<=r.to);
});
test('five hollow arch openings use only three draw meshes at low',()=>{
 const root=new T.Group(),p=attachM07AqueductGallery(T,root,AQUEDUCTS[0],terrainHeight,waterAt,{low:true});
 assert.equal(p.arches,5);assert.equal(p.batches,3);assert.ok(p.triangles<=1000);
 for(const o of root.children){
  const a=o.geometry.getAttribute('position');
  assert.ok(a.array.every(Number.isFinite));
  for(let i=0;i<a.count;i++)assert.ok(a.getY(i)>p.base+1.15);
 }
});
