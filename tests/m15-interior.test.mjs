import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {interiorPlan,renderInteriorBay,resonanceFrame} from '../dist/m15-interior.js';
test('All five interiors have two dedicated wall bays, clear of openings',()=>{
 const plan=interiorPlan();assert.equal(plan.length,10);assert.equal(new Set(plan.map(p=>p.room)).size,5);
 for(const p of plan){
  const w=L.WALLS.find(w=>w.id===p.wallId),r=L.ROOMS.find(r=>r.id===p.room);
  assert.ok(w&&r);assert.ok(Math.abs(p.x-w.x)<=.32);
  assert.ok(Math.abs(p.z-w.z)+p.span/2<=w.d/2);
  assert.equal(Math.sign(r.x-w.x),p.side);
  for(const compact of [false,true]){
   const box=(x,y,z,ww,h,d,m)=>{assert.ok([x,y,z,ww,h,d].every(Number.isFinite));assert.ok(Math.min(ww,h,d)>0);assert.ok(Math.abs(x-w.x)+ww/2<=.70);assert.ok(Math.abs(z-w.z)+d/2<=w.d/2);assert.ok(y-h/2>=w.y-1e-8&&y+h/2<=w.y+w.h);};
   const beam=(a,b,r,m,g)=>{assert.ok([...a,...b,r].every(Number.isFinite)&&r>0);for(const x of [a,b]){assert.ok(Math.abs(x[0]-w.x)<=.70);assert.ok(Math.abs(x[2]-w.z)<=w.d/2);}};
   renderInteriorBay(p,{box,beam,sign(){},light(){},compact});
  }
 }
});
test('Resonance is zero when inactive and smoothly bounded when active',()=>{
 for(let t=0;t<35;t+=.1){const off=resonanceFrame(t,0),on=resonanceFrame(t,1);assert.equal(off.pulse,0);assert.equal(off.arch,0);assert.ok(on.pulse>=.58-1e-8&&on.pulse<=1);assert.ok(on.arch>=.64-1e-8&&on.arch<=1);assert.ok(on.travel>=0&&on.travel<1);}
});
