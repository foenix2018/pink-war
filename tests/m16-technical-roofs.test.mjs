import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,buildCollisions} from '../dist/m16-layout.js';
import {planM16TechnicalRoofs,attachM16TechnicalRoofs} from '../dist/m16-technical-roofs.js';

test('only the three technical halls get roof shells and every shell sits on the existing slab',()=>{
 const plans=planM16TechnicalRoofs(ROOMS);
 assert.deepEqual(plans.map(p=>p.room.id),['maintenance','security','tunnel']);
 assert.equal(new Set(plans.map(p=>JSON.stringify(p.forms))).size,3);
 for(const p of plans){
  assert.ok(p.base<p.room.height+p.room.h+.36);
  assert.ok(p.base>p.room.height+p.room.h+.32);
  assert.ok(p.overhang<.25);
  assert.ok(p.section[0][0]===-p.half&&p.section.at(-1)[0]===p.half);
 }
});

test('roofs stay inside existing eaves and preserve the route and collisions',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['steel','dark','concrete','paint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM16TechnicalRoofs(T,root,ROOMS,M);
 assert.deepEqual(p.stats,{roofs:3,triangles:108});
 for(const o of root.children){
  o.geometry.computeBoundingBox();const {min,max}=o.geometry.boundingBox;
  const r=ROOMS.find(r=>o.name.endsWith(r.id));
  assert.ok(min.x>r.x-r.w/2-.25&&max.x<r.x+r.w/2+.25);
  assert.ok(min.z>r.z-r.d/2-.25&&max.z<r.z+r.d/2+.25);
 }
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
