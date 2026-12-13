import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as M15 from '../dist/m15-layout.js';
import * as M16 from '../dist/m16-layout.js';
import * as M19 from '../dist/m19bis-layout.js';
import {PRIMARY_PATH} from '../dist/m16-floor-spec.js';
import {createTalusPlan,fitsTalus,talusMask,talusGeometry,attachTalus} from '../dist/pw-talus.js';
import {createGeologicalSurface} from '../dist/pw-geologic-surface.js';

const sets=[
 [15,M15.groundSample,(x,z)=>M15.inside(x,z)||Math.abs(x)>189||Math.abs(z)>189],
 [16,M16.groundSample,(x,z)=>M16.inside(x,z)||(Math.abs(x)<14&&Math.abs(z-108)<18)],
 [19,M19.height,(x,z)=>M19.pathGrade(x,z)<9||z<-84||z>33||M19.PIERS.some(([u,v])=>Math.hypot(u-x,v-z)<2.1)],
];
test('three sites place distinct deposits on actual terrain, never in the route reserve',()=>{
 const colors=new Set();
 for(const [id,sample,protect] of sets)for(const compact of [false,true]){
  const p=createTalusPlan(id,{sample,protect,compact});
  assert.ok(p.fans.length>=4&&p.stones.length>=24);
  assert.ok(p.stones.length<=(compact?300:550));
  for(const f of p.fans)assert.ok(Math.abs(Math.hypot(f.vx,f.vz)-1)<1e-8);
  assert.deepEqual([...new Set(p.stones.map(o=>o.type))].sort(),[0,1,2]);
  assert.ok(new Set(p.stones.map(o=>o.color)).size>=7);
  for(const o of p.stones){
   colors.add(o.color);assert.ok(fitsTalus(protect,o.x,o.z,o.radius));
   assert.ok(o.y<=sample(o.x,o.z));assert.ok(o.h<=.63);
   assert.ok(Math.abs(Math.hypot(o.nx,o.ny,o.nz)-1)<1e-8);
  }
  assert.ok(p.stones.some(o=>talusMask(p,o.x,o.z)>.19));
 }
 assert.ok(colors.size>18);
});
test('N16 trail and N19 viaduct stay clear of both tint and physical scatter',()=>{
 for(const [id,sample,protect] of sets.slice(1)){
  const p=createTalusPlan(id,{sample,protect});
  for(const r of id===16?[PRIMARY_PATH,...M16.EXPLORATION]:M19.ROUTES){
   for(let i=1;i<r.points.length;i++){
    const [x,z]=r.points[i-1],[u,v]=r.points[i];
    for(let k=0;k<=24;k++)assert.equal(talusMask(p,x+(u-x)*k/24,z+(v-z)*k/24),0);
   }
  }
 }
});
test('stone shapes are different, valid and grouped into at most three render draws',()=>{
 const geos=[0,1,2].map(n=>talusGeometry(T,n,true));
 assert.equal(new Set(geos.map(g=>g.index.count)).size,2); // worn/split share a budget, not the shape
 assert.notDeepEqual(geos[1].attributes.position.array,geos[2].attributes.position.array);
 for(const g of geos){
  const n=g.attributes.position.count;
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  assert.ok(g.index.array.every(k=>k>=0&&k<n));
  g.dispose();
 }
 const [id,sample,protect]=sets[1],p=createTalusPlan(id,{sample,protect,compact:true});
 const group=new T.Group(),geology=createGeologicalSurface(T,16,{compact:true}),layer=attachTalus(T,group,geology,p,{compact:true});
 assert.equal(layer.stats().draws,3);
 assert.ok(layer.stats().triangles<9500);
 assert.equal(group.children[0].children.length,3);
 layer.dispose();assert.equal(group.children.length,0);geology.dispose();
});
