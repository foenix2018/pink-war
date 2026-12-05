import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {groundSample,inside,GUIDES,buildCollisions} from '../dist/m17-layout.js';
import {frontageCollisions,m17FrontagePlan,attachM17LiberationFrontage} from '../dist/m17-liberation-frontage.js';
test('all renewed street buildings stay outside the authored path and meet the terrain',()=>{
 const p=m17FrontagePlan(groundSample);
 assert.equal(p.length,3);
 for(const a of p){
  assert.ok(a.foundation.every(([x,y,z])=>!inside(x,z)&&Math.abs(groundSample(x,z)-y)<1.9));
  assert.ok(a.stack.at(-1)[0][1]>a.h+12);
 }
 const boxes=frontageCollisions(groundSample);
 assert.equal(boxes.length,9);assert.ok(buildCollisions().filter(x=>x.kind==='mur de Vesper').length>=9);
 for(const p of GUIDES.flat())assert.ok(!boxes.some(b=>Math.abs(p.x-b.x)<=b.hx+1&&Math.abs(p.z-b.z)<=b.hz+1));
});
test('recesses remain batched and roofs retain broken silhouettes',()=>{
 const g=new T.Group(),M={warm:new T.MeshBasicMaterial()};
 const f=attachM17LiberationFrontage(T,g,M,{groundAt:groundSample,compact:true});
 assert.equal(f.stats.buildings,3);assert.ok(f.stats.bays>140&&f.stats.triangles<3800&&f.stats.batches<=9);
 assert.equal(g.children.filter(o=>o.material.transparent).length,1);f.dispose();assert.equal(g.children.length,0);
});
