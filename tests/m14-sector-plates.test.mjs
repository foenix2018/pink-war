import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOORS,ROOMS,UPPER_RAILS} from '../dist/m14-layout.js';
import {sectorDoor,sectorCeiling,PAD_LIGHTS} from '../dist/m14-sector-plates.js';

test('five threshold plates face their incoming bridge or ramp and fit within each lintel',()=>{
 const incoming={admin:[-100,32],lab:[-100,-36],data:[-56,-55],locks:[-30,-104],transfer:[105,4]};
 for(const r of ROOMS){
  const {mount:m,signs}=sectorDoor(r);
  assert.ok(m.w>10&&m.w<10.4);
  assert.ok(m.y-m.h/2>r.height+3.6);
  assert.ok(m.y+m.h/2<r.height+r.h);
  for(const s of signs){
   const nx=Math.sin(s.yaw),nz=Math.cos(s.yaw),dx=s.x-m.x,dz=s.z-m.z;
   assert.ok(nx*dx+nz*dz>m.d/2&&nx*dx+nz*dz<m.d/2+.041);
   assert.ok(Math.abs(dx*nz-dz*nx)+(s.w+.018)/2<m.w/2);
   assert.ok(Math.abs(s.y-m.y)+(s.h+.018)/2<m.h/2);
  }
  const a=signs[0],[x,z]=incoming[r.id];
  assert.ok((x-a.x)*Math.sin(a.yaw)+(z-a.z)*Math.cos(a.yaw)>1,r.id);
 }
});
test('ceiling runs and luminaires stay under their own roof',()=>{
 for(const r of ROOMS){
  const parts=sectorCeiling(r),y=r.height+r.h;
  assert.equal(parts.filter(p=>p.m==='warm'||p.m==='blue').length,3);
  assert.ok(parts.some(p=>p.y+p.h/2>=y));
  for(const p of parts){
   assert.ok(Math.abs(p.x-r.x)+p.w/2<r.w/2);
   assert.ok(Math.abs(p.z-r.z)+p.d/2<r.d/2);
   assert.ok(p.y+p.h/2<y+.36);
   assert.ok(p.y-p.h/2>y-.5);
  }
 }
});
test('physical pad fixtures leave the H and approach centre unobstructed; plaques use existing rails',()=>{
 const f=FLOORS.find(f=>f.id==='evac');assert.equal(PAD_LIGHTS.length,18);
 for(const [x,z] of PAD_LIGHTS){
  assert.ok(x>f.x1+.3&&x<f.x2-.3&&z>f.z1+.3&&z<f.z2-.3);
  assert.ok(Math.abs(x-105)>=4);
 }
 assert.ok(UPPER_RAILS.some(r=>r.y0===56&&r.z===-72&&r.d===-72&&r.x<111.6&&r.b>114.8));
 assert.ok(UPPER_RAILS.some(r=>r.y0===8&&r.x===132&&r.b===132&&r.z<113.4&&r.d>116.6));
});
