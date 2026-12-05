import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,ROOMS,buildCollisions} from '../dist/m16-layout.js';
import {archiveAperture} from '../dist/m16-refuge-shell.js';
import {planM16CourtyardEaves,attachM16CourtyardEaves} from '../dist/m16-courtyard-eaves.js';
const plans=planM16CourtyardEaves(WALLS,ROOMS);

test('the eaves are fixed to two service-side walls of each room, not above the memorial',()=>{
 assert.equal(plans.length,4);
 assert.deepEqual(plans.map(p=>p.room.id),['archives','archives','medical','medical']);
 for(const p of plans){
  assert.ok(p.span<(p.archive?p.w.w:p.w.d));
  assert.ok(p.base+1.08<p.w.y+p.w.h+.36);
  assert.ok(p.base-p.w.y>3.9);
  if(p.archive){const a=archiveAperture(p.w);assert.ok(p.base+.18>p.w.y+a.shoulder+a.rise+.5);}
  const c=p.archive?p.room.x:p.room.z,v=p.archive?p.w.x:p.w.z;
  assert.ok(Math.abs(v-c)-p.span*.5>=5.2);
 }
});
test('folded eaves use existing batches while staying detached from the collision topology',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),beam=[];
 const p=attachM16CourtyardEaves(T,WALLS,ROOMS,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;},beam(...a){beam.push(a);}});
 assert.equal(p.stats.eaves,4);assert.equal(p.stats.batches,4);assert.equal(beam.length,8);
 assert.ok(p.stats.triangles<380);
 for(const m of root.children)assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
