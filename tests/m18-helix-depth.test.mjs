import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WALLS,walkSurfaces} from '../dist/m18-layout.js';
import {HELIX_DAWN,HELIX_MACHINE_SHEDS,plantWallBays,paintHelixDepth} from '../dist/m18-helix-depth.js';
test('no separate light, collider or route is added, and all annexes stay beyond the map',()=>{
 let parts=0;const hit=()=>parts++;const s=paintHelixDepth({box:hit,beam:hit,inst:hit,cyl:hit},{compact:true});
 assert.equal(s.pieces,parts);assert.ok(s.wallBays>=130);assert.equal(s.sheds,6);assert.ok(s.verticalSets>=15);
 for(const a of HELIX_MACHINE_SHEDS){
  const u=a.a*1.12,v=a.b*1.12;
  assert.ok(a.x-u>190||a.x+u< -190||a.z-v>190||a.z+v< -190);
  for(const s of [-1,1])for(const q of [-1,1])assert.deepEqual(walkSurfaces(a.x+s*u,a.z+q*v),[]);
 }
});
test('indoor panels stop at existing walls and the sky is a small local WebP',()=>{
 for(const b of plantWallBays({compact:true})){
  assert.ok(WALLS.includes(b.a));assert.ok(Math.abs(b.centre)+b.width/2<=(b.along?b.a.w:b.a.d)/2+1e-8);
 }
 const b=readFileSync(new URL('../dist/'+HELIX_DAWN.slice(2),import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<28_000&&b.length>3500);
});
