import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,walkSurfaces,nearRoute} from '../dist/m12-layout.js';
import {REFUGE_OUTPOSTS,SNOW_FIELD_SKY,paintRefugeDepth,refugeRidgeGeometry} from '../dist/m12-refuge-depth.js';
test('backdrop ridges are far beyond walkable limits and have a compact geometry',()=>{
 const g=refugeRidgeGeometry(T,{low:true}),pos=g.getAttribute('position');
 for(let i=0;i<pos.count;i++)assert.ok(Math.hypot(pos.getX(i),pos.getZ(i))>190);
 assert.ok(g.index.count<=14500 && g.index.count>=4000);assert.ok(g.getAttribute('color').count===pos.count);g.dispose();
});
test('refuge annex silhouettes lie entirely off the existing decks and routes',()=>{
 for(const a of REFUGE_OUTPOSTS){
  const w=a.w*.57,d=a.d*.60;
  assert.ok(AREAS.every(o=>a.x+w<o.x1||a.x-w>o.x2||a.z+d<o.z1||a.z-d>o.z2));
  for(const [x,z] of [[a.x,a.z],[a.x+w,a.z+d],[a.x-w,a.z+d],[a.x+w,a.z-d],[a.x-w,a.z-d]]){
   assert.deepEqual(walkSurfaces(x,z),[]);assert.ok(!nearRoute(x,z,a.y,4));
  }
 }
});
test('annex construction emits only static geometry and a compact photographic sky',()=>{
 let parts=0;const hit=()=>parts++;
 const s=paintRefugeDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.pieces,parts);assert.equal(s.annexes,6);assert.equal(s.roofs,14);
 assert.ok(s.shutters>30&&s.drains>=9&&parts<1000);
 const b=readFileSync(new URL('../dist/'+SNOW_FIELD_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3000);
});
