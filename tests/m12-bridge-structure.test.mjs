import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m12BridgePlan,BRIDGE_RUNS} from '../dist/m12-bridge-structure-plan.js';
import {BRIDGE_SUPPORTS_MODEL,createM12BridgeStructure} from '../dist/m12-bridge-structure.js';
import {ROAD_DECKS,floorAt,walkSurfaces,buildCollisions} from '../dist/m12-layout.js';

test('five bridge runs cover every exposed deck centre and the girders follow the real miter offsets',()=>{
 const {spans,piers}=m12BridgePlan();
 assert.equal(BRIDGE_RUNS.length,5);assert.equal(spans.length,13);assert.equal(piers.length,8);
 for(const [i,{a,b}] of ROAD_DECKS.entries()){
  const [x,y,z]=a.map((v,j)=>(v+b[j])*.5);
  assert.equal(spans.some(s=>s.i===i),floorAt(x,z)<y-.16);
 }
 for(const s of spans)for(let end=0;end<2;end++){
  const p=[s.a,s.b][end];
  for(const side of s.sides){
   assert.equal(side[end][1],p[1]);
   assert.ok(Math.hypot(p[0]-side[end][0],p[2]-side[end][2])<3.41);
  }
 }
 for(const p of piers){
  assert.ok(p.top<p.y-.90&&p.top>p.foot+2);
  assert.ok(p.foot<-25&&p.ground==='lac');
  assert.ok(walkSurfaces(p.x,p.z).some(w=>Math.abs(w.height-p.y)<.022));
  assert.ok(!walkSurfaces(p.x,p.z).some(w=>w.height<p.y-2&&w.height>p.foot+2));
  assert.ok(Math.abs((p.saddle[0][1]+p.saddle[1][1])*.5-p.top)<1e-8);
 }
});
test('authored Blender structure is batched, and fallback is supported with identical game collisions',async()=>{
 const p=new T.Group(),materials={steel:new T.MeshStandardMaterial(),concrete:new T.MeshStandardMaterial()};
 const unchanged=JSON.stringify(buildCollisions()),data=readFileSync(BRIDGE_SUPPORTS_MODEL);
 const art=createM12BridgeStructure(T,p,materials,{fetchImpl:async()=>new Response(data)});
 await art.ready;
 assert.deepEqual(art.stats(),{mode:'blender',triangles:10408,bytes:data.length,batches:3,spans:13,piers:8});
 const support=p.children[0].children.find(o=>o.material.metalness===.04);support.geometry.computeBoundingBox();
 assert.ok(support.geometry.boundingBox.min.y<-27.8&&support.geometry.boundingBox.max.y>12);
 art.dispose();assert.equal(p.children.length,0);
 const fallback=createM12BridgeStructure(T,p,materials,{fetchImpl:async()=>new Response('',{status:404})});
 await fallback.ready;
 assert.equal(fallback.stats().mode,'native');assert.ok(fallback.stats().triangles>600&&fallback.stats().batches===2);
 assert.equal(JSON.stringify(buildCollisions()),unchanged);
 fallback.dispose();assert.equal(p.children.length,0);
});
