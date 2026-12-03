import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WALLS,walkSurfaces} from '../dist/m16-layout.js';
import {MEMORY_SKY,MEMORY_SERVICE_OUTPOSTS,memoryDepthWalls,paintMemoryDepth} from '../dist/m16-memory-depth.js';
test('memory structures are outside the level and the quiet sky is light',()=>{
 for(const a of MEMORY_SERVICE_OUTPOSTS){
  const u=a.a*1.12,v=a.b*1.12;
  assert.ok(a.x-u>190||a.x+u< -190||a.z-v>190||a.z+v< -190);
  for(const s of [-1,1])for(const q of [-1,1])assert.deepEqual(walkSurfaces(a.x+s*u,a.z+q*v),[]);
 }
 const b=readFileSync(new URL('../dist/'+MEMORY_SKY.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3500);
});
test('all fitted archive panels and maintenance cladding match existing wall spans',()=>{
 for(const p of memoryDepthWalls({compact:true})){
  assert.ok(WALLS.includes(p.a));
  assert.ok(Math.abs(p.centre)+p.width/2<=(p.along?p.a.w:p.a.d)/2+1e-8);
 }
});
test('lights use existing materials, static details preserved by mobile LOD',()=>{
 let parts=0;const hit=()=>parts++;const s=paintMemoryDepth({box:hit,beam:hit,inst:hit},{compact:true});
 assert.equal(s.pieces,parts);assert.ok(s.wallBays>=85&&s.sconces>=10);assert.equal(s.outposts,6);assert.equal(s.roofSupports,10);
});
