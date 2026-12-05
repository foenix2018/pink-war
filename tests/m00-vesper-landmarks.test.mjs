import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {VESPER_AVENUE,vesperFrame} from '../dist/m00-vesper-plan.js';
import {vesperLandmarkPlan,buildVesperLandmarks} from '../dist/m00-vesper-landmarks.js';

test('the two bridges seat in real blocks and do not touch the camera, traffic or transmission screen',()=>{
 const {crossings,exchange}=vesperLandmarkPlan();
 assert.equal(crossings.length,2);
 for(const p of crossings){
  for(const x of p.x){const room=VESPER_AVENUE.buildings.find(o=>Math.abs(x-o.x)<o.w/2&&Math.abs(p.z-o.z)<o.d/2);assert.ok(room&&room.h>p.deck+2.7);}
  assert.ok(p.pier-.73>VESPER_AVENUE.width/2);
  assert.ok(p.deck-1.14>9.9);
  for(let i=0;i<6;i++)assert.ok(vesperFrame(i,4).eye[1]<p.deck-1.14);
 }
 assert.ok(crossings.every(p=>Math.abs(p.z-VESPER_AVENUE.screens[0].z)>p.w/2+5));
 assert.ok(exchange.z+exchange.outer<Math.min(...VESPER_AVENUE.tracks.map(o=>Math.min(o.from,o.to))));
});
test('compact landmark meshes remain bounded, shared by finish, disposable',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['limestone','trim','steel','dusk','aqua','warm'].map(k=>[k,new T.MeshStandardMaterial()]));
 const p=buildVesperLandmarks(T,root,M,{compact:true});
 assert.equal(p.stats.crossings,2);
 assert.equal(p.stats.exchange,1);
 assert.ok(p.stats.panes>=60&&p.stats.triangles<2100&&p.stats.batches<=19);
 for(const o of root.children){
  assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
  assert.ok(Object.values(M).includes(o.material));
 }
 p.dispose();assert.equal(root.children.length,0);
});
