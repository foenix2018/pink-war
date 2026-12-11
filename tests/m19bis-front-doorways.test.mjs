import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {height} from '../dist/m19bis-layout.js';
import {BUNKERS} from '../dist/m19bis-front-plan.js';
import {planFrontDoorway,dressFrontDoorway} from '../dist/m19bis-front-doorways.js';

test('both open door leaves remain entirely outside their existing apertures',()=>{
 const doors=BUNKERS.map(planFrontDoorway);
 assert.deepEqual(doors.map(d=>d.leaf.kind),['hinged','sliding']);
 for(const {arch:a,leaf:l,threshold:t} of doors){
  assert.ok(Math.abs(l.x-a.x)-l.width/2>=a.half+.2);
  assert.ok(t.x1>a.x-a.half&&t.x2<a.x+a.half);
 }
});
test('both concrete thresholds hug the walkable terrain and add no raised step',()=>{
 for(const b of BUNKERS){
  let checked=0;
  dressFrontDoorway(T,b,height(b.x,b.z),height,{add(g){
   const ps=g.attributes.position;
   for(let i=0;i<ps.count;i++){
    const over=ps.getY(i)-height(ps.getX(i),ps.getZ(i));
    assert.ok(over>.035&&over<.039);
   }
   checked+=ps.count;g.dispose();
  },box(){},rod(){}});
  assert.ok(checked>100);
 }
});
