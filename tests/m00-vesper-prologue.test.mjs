import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createVesperTransit,vesperVehiclePose} from '../dist/m00-vesper-transit.js';
import {VESPER_AVENUE,vesperFrame} from '../dist/m00-vesper-plan.js';

test('same composition carries the surveillance takeover; citizens and traffic contrast with the later silence',()=>{
 const original=vesperFrame(2,0),cut=vesperFrame(2,6.8),last=vesperFrame(3,3);
 assert.deepEqual(original.eye,last.eye);assert.deepEqual(original.focus,last.focus);
 assert.equal(original.worldCut,0);assert.equal(cut.worldCut,1);assert.equal(last.message,true);
 assert.ok(original.daylight>last.daylight);assert.ok(original.transit>last.transit);
 assert.ok(vesperFrame(4,6.3).signal>.95);assert.equal(vesperFrame(0,7).signal,0);
 assert.equal(VESPER_AVENUE.buildings.length,10);
});
test('reduced motion holds each view; moving vehicles park within the fictional road envelope',()=>{
 assert.deepEqual(vesperFrame(0,0,{reduced:true}).eye,vesperFrame(0,6,{reduced:true}).eye);
 const a=vesperFrame(0,2),b=vesperFrame(3,5);
 for(let i=0;i<6;i++){
  const t=vesperVehiclePose(i,a,2),s=vesperVehiclePose(i,b,5);
  assert.ok(Math.abs(t.x)<VESPER_AVENUE.width*.5 && Math.abs(s.x)<VESPER_AVENUE.width*.5);
  assert.equal(s.pulse,1);assert.ok(Number.isFinite(t.z)&&Number.isFinite(s.z));
 }
 const root=new T.Group(),m=createVesperTransit(T,root,{compact:true});
 assert.equal(m.count,6);assert.ok(root.children.every(x=>x.children.length<=9));
 m.dispose();assert.equal(root.children.length,0);
});

test('both sidewalks stay outside the ground-floor shells and the quay stays outside the car central axis',()=>{
 assert.ok(VESPER_AVENUE.buildings.every(o=>Math.abs(o.x)-o.w/2>10.9));
 assert.ok(Math.abs(VESPER_AVENUE.station.x)-1.12>Math.abs(VESPER_AVENUE.tracks[0].x)+1.2);
});
