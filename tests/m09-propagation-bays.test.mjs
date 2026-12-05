import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m09PropagationBays,attachM09PropagationBays} from '../dist/m09-propagation-bays.js';
import {buildCollisions} from '../dist/m09-layout.js';
test('the glazed pods start beneath real terraces and never reach deck height',()=>{
 const p=m09PropagationBays();
 assert.deepEqual(p.map(x=>x.id),['pavilion','research']);
 for(const {rings,p:r,drop} of p){
  assert.ok(rings[0].filter(([x,y,z])=>y<r.y&&Math.hypot(x-r.x,z-r.z)<r.r).length>=4);
  assert.ok(rings.flat().every(([,y])=>y<r.y-2.0));
  assert.ok(rings.at(-1).every(([,y])=>y<r.y-drop));
 }
});
test('transparent glass is batched and the fixed route is unchanged',()=>{
 const root=new T.Group();
 const c=JSON.stringify(buildCollisions()),p=attachM09PropagationBays(T,root,{low:true});
 assert.equal(p.stats.bays,2);assert.ok(p.stats.panes>=12&&p.stats.triangles<560);
 assert.equal(root.children.filter(o=>o.material.transparent).length,2);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
