import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m18-layout.js';
import {helixRoomDoor} from '../dist/m18-helix-fixtures.js';
import {planM18HelixLintels,attachM18HelixLintels} from '../dist/m18-helix-lintels.js';

test('each lintel follows the actual arrivals, above signs and seated on both jambs',()=>{
 const plans=planM18HelixLintels(ROOMS);
 assert.equal(plans.length,7);
 assert.equal(new Set(plans.map(p=>JSON.stringify(p.rise))).size,7);
 for(const p of plans){
  const {housing}=helixRoomDoor(p.room);
  const mid=p.local(0,housing.y,0);
  assert.ok(Math.hypot(mid[0]-housing.x,mid[2]-housing.z)<.001);
  assert.ok(p.base>housing.y+housing.h/2);
  for(const s of [p.stations[0],p.stations.at(-1)]){
   const [x,y,z]=p.local(s.u,s.underside,0);
   assert.ok(WALLS.some(w=>Math.abs(x-w.x)<w.w/2+.001&&Math.abs(z-w.z)<w.d/2+.001&&y>w.y&&y<w.y+w.h));
  }
 }
});

test('seven lintels consume 252 triangles with no changes to navigation',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['steel','dark','concrete','paint','ceramic'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM18HelixLintels(T,root,ROOMS,M);
 assert.deepEqual(p.stats,{lintels:7,triangles:252,batches:5});
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
