import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planForestRiverbed,scatter,riverInfo,terrainHeight,waterAt} from '../dist/foret.js';
import {makeM07RiverbedGeometry} from '../dist/m07-riverbed.js';

test('river pebbles collect in irregular deposits and stay out of the ford and channel centre',()=>{
 const world=scatter(42),mobile=planForestRiverbed(world,[],{low:true}),full=planForestRiverbed(world,[]);
 assert.ok(mobile.stones.length>=65&&mobile.stones.length<full.stones.length);
 assert.ok(mobile.patches.size>=9);
 assert.deepEqual(mobile,planForestRiverbed(world,[],{low:true}));
 for(const d of [mobile,full]){
  assert.ok(d.stones.filter(s=>s.ex).length>8);
  assert.ok(d.stones.filter(s=>s.ex).length<d.stones.length*.25);
  for(const s of d.stones){
   assert.ok(s.base<s.bed&&s.top>s.bed&&s.bed<s.water);
   assert.equal(s.bed,terrainHeight(s.x,s.z));assert.equal(s.water,waterAt(s.x,s.z));
   const info=riverInfo(s.x,s.z);assert.ok(info.d>2.2);
   assert.ok(Math.abs(s.z-6)>4.4+s.a);
   if(s.ex)assert.ok(s.top>s.water+.079&&s.top<s.water+.261);
   else assert.ok(s.top<=s.water-.067);
  }
  for(const [i,s] of d.stones.entries())for(const t of d.stones.slice(0,i)){
   assert.ok(Math.hypot(s.x-t.x,s.z-t.z)>=(s.a+t.a)*.94+.08);
  }
 }
 const protectedBed=planForestRiverbed(world,[{x:-23,z:22,hx:10,hz:10,ry:.27}],{low:true});
 assert.ok(protectedBed.stones.length<mobile.stones.length);
});

test('one indexed lightweight pebble mesh with wet stones shaped in 3D',()=>{
 const d=planForestRiverbed(scatter(42),[],{low:true});
 const g=makeM07RiverbedGeometry(T,d.stones);
 assert.ok(g.index.count/3<3800);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 assert.equal(g.attributes.uv.count,g.attributes.position.count);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 for(const b of d.stones.slice(0,20)){
  const a=makeM07RiverbedGeometry(T,[b]);a.computeBoundingBox();
  assert.ok(Math.abs(a.boundingBox.min.y-b.base)<1e-5);
  assert.ok(Math.abs(a.boundingBox.max.y-b.top)<1e-5);
 }
});
