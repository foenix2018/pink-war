import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m17-layout.js';
import {uprisingRoofPlan,attachUprisingRoofs} from '../dist/m17-civic-roofs.js';
test('each civic sector acquires its own roof without modifying the footprint',()=>{
 const roofs=ROOMS.map(uprisingRoofPlan);
 assert.equal(new Set(roofs.map(p=>p.profile.length)).size,3);
 roofs.forEach((p,i)=>{
  const r=ROOMS[i];assert.ok(p.z1>r.z-r.d/2&&p.z2<r.z+r.d/2);
  assert.ok(p.profile.every(([x,y])=>Math.abs(x-r.x)<r.w/2&&y>=r.height+r.h));
 });
});
test('folded geometry is batched and frees its resources on exit',()=>{
 const mats=Object.fromEntries(['steel','concrete','ceramic','paint','glass'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),r=attachUprisingRoofs(T,root,ROOMS,mats,{compact:true});
 assert.equal(r.stats.rooms.length,3);assert.ok(r.stats.batches<=5);
 r.dispose();assert.equal(root.children.length,0);
});
