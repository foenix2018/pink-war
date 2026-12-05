import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {midChapterSpaces} from '../dist/m09-layout.js';
import {m09ServiceRoofline,attachM09ServiceRoofline} from '../dist/m09-service-roofline.js';
const plan=midChapterSpaces();
test('three distinct silhouettes fit entirely above the authored service rooms',()=>{
 const roofs=m09ServiceRoofline(plan);
 assert.deepEqual(roofs.map(p=>p.room),['research','control','extraction']);
 for(const r of roofs){
  const w=plan.walls.find(w=>w.id===r.id+'-ceiling');
  assert.ok(r.x1>w.x-w.w/2&&r.x2<w.x+w.w/2);
  assert.ok(r.z1>w.z-w.d/2&&r.z2<w.z+w.d/2);
  assert.ok(Math.abs(r.y-(w.y+w.h-.015))<1e-8);
  assert.ok(r.top.every(([x,y])=>x>=r.x1-.0001&&x<=r.x2+.0001&&y>w.y+w.h&&y<r.y+1.20));
 }
 assert.equal(new Set(roofs.map(r=>r.top.length)).size,3);
});
test('caps are lightweight and release all owned objects',()=>{
 const root=new T.Group(),res=attachM09ServiceRoofline(T,root,plan);
 assert.deepEqual(res.stats,{roofs:3,triangles:96});
 assert.equal(root.children.length,3);
 for(const {geometry:g} of root.children)assert.ok(g.attributes.normal.array.every(Number.isFinite));
 res.dispose();assert.equal(root.children.length,0);
});
