import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,walkSurfaces,buildCollisions} from '../dist/m11-layout.js';
import {INTAKE_SILHOUETTES,CASCADE_AXES,VESPER_CLEARING_SKY,crossingDrainPlan,runoffPlan,paintCrossingDepth} from '../dist/m11-crossing-depth.js';
test('the three upper-reservoir silhouettes are independent of every playable deck and ramp',()=>{
 for(const t of INTAKE_SILHOUETTES){
  const c=t.r*1.12+.6;
  assert.ok(AREAS.every(a=>t.x-c>a.x2||t.x+c<a.x1||t.z-c>a.z2||t.z+c<a.z1));
  assert.deepEqual(walkSurfaces(t.x,t.z),[]);
 }
 for(const s of runoffPlan()) assert.ok(CASCADE_AXES.every(x=>Math.abs(x-s.x)>s.w*.5+7));
});
test('drains respect every walkable floor height and stay out of props',()=>{
 const colliders=buildCollisions();
 for(const [x,z,height] of crossingDrainPlan()){
  assert.ok([-.95,.95].every(u=>walkSurfaces(x+u,z).some(f=>height===f.height)));
  assert.ok(!colliders.some(b=>!b.walkableSurface&&height>=b.y-.05&&height<b.y+b.height+.22&&Math.abs(z-b.z)<b.hz+.25&&Math.abs(x-b.x)<b.hx+1.01));
 }
 assert.ok(crossingDrainPlan().length>=15);
});
test('all eleven facades receive coarse finishing and the optional sky is a compact photo',()=>{
 let called=0;const add=()=>called++, noop=()=>{};
 const cfg={box:add,rod:add,quad:add,add,stamp:add,sector:noop}, s=paintCrossingDepth(cfg,{low:true});
 assert.equal(s.details,called);assert.equal(s.facades,11);assert.ok(s.louvres>12&&s.details<940);
 const img=readFileSync(new URL('../dist/'+VESPER_CLEARING_SKY.slice(2),import.meta.url));
 assert.equal(img.toString('ascii',8,12),'WEBP');assert.ok(img.length>6000&&img.length<36_000);
});
