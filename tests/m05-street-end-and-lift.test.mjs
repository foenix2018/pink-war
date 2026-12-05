import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,DOORS,buildCollisions} from '../dist/ligne9-layout.js';
import {m05StreetEndPlan,renderM05StreetEnd,renderM05LiftApron} from '../dist/m05-street-end-and-lift.js';
const M=Object.fromEntries(['streetWarm','streetTint','concrete','ceiling','plate','dark','steel'].map(x=>[x,x]));
const check=(_m,o,u,v)=>assert.ok([...o,...u,...v].every(Number.isFinite)&&Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-8);
test('each glazing panel is recessed inside a genuine stepped facade bay',()=>{
 const r=ROOMS.find(r=>r.id==='rue'),p=m05StreetEndPlan(r);
 let windows=0;
 for(const t of p.tiers){
  for(const [l,h] of t.bays){assert.ok(l>t.soft&&h<1-t.soft&&h>l);}
  assert.ok(t.reveal>=.22);windows+=t.bays.length;
 }
 const stats=renderM05StreetEnd(r,M,check);
 assert.equal(windows,12);assert.equal(stats.windows,12);assert.ok(stats.triangles===214);
});
test('the lift hood leaves player clearance and the existing casing and sign untouched',()=>{
 const d=DOORS.find(d=>d.id==='cabine'),points=[];
 const {triangles}=renderM05LiftApron(T,ROOMS,DOORS,buildCollisions(),M,(m,o,u,v,tri)=>{
  check(m,o,u,v);points.push(o,o.map((x,i)=>x+u[i]),o.map((x,i)=>x+v[i]));
  if(!tri)points.push(o.map((x,i)=>x+u[i]+v[i]));
 });
 assert.equal(triangles,28);
 assert.ok(points.every(([x,y,z])=>x<44&&x>42.9&&y>d.height&&y<3.6&&Math.abs(z-d.centre)<2.04));
 assert.deepEqual(renderM05LiftApron(T,ROOMS,DOORS,[],M,check),{triangles:0});
});
