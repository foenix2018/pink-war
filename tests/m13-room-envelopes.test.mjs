import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,Y} from '../dist/m13-layout.js';
import {laboratoryRoofProfile,attachLabEnvelopes} from '../dist/m13-room-envelopes.js';
test('the three room profiles do not occupy fan footprints or change room clearance',()=>{
 const peaks=[];
 for(const r of ROOMS){
  const {profile,base,z1,z2}=laboratoryRoofProfile(r,Y);peaks.push(Math.max(...profile.map(p=>p[1]-base)));
  assert.ok(profile.every(([x,y])=>y>=base&&Math.abs(x-r.x)<r.w*.29-2.27));
  assert.ok(z1>r.z-r.d/2&&z2<r.z+r.d/2);
 }
 assert.equal(new Set(peaks.map(p=>p.toFixed(2))).size,3);
});
test('all roof shells are emitted in reusable batches',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['white','steel','blue','dark','polymer'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=attachLabEnvelopes(T,root,ROOMS,Y,mats,{compact:true});
 assert.equal(r.stats.faces.length,3);assert.ok(r.stats.batches<=5);
 assert.ok(root.children[0].children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
});
