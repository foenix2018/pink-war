import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORATION,ROOMS,groundSample} from '../dist/m18-layout.js';
import {helixRoomDoor,helixCeiling,helixTrailPlaque} from '../dist/m18-helix-fixtures.js';

test('seven HELIX thresholds face the correct approach and each plate fits its lintel',()=>{
 const incoming={'sector-1':[-75,130],'sector-2':[-50,74],'sector-3':[-105,50],'sector-4':[-130,-19],'sector-5':[-61,-45],'sector-6':[29,-45],'sector-7':[55,14]};
 for(const r of ROOMS){
  const {housing:m,signs}=helixRoomDoor(r);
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
test('service runs, roof clips and distinct luminaires stay inside the true ceiling envelopes',()=>{
 assert.equal(ROOMS.reduce((n,r)=>n+helixCeiling(r).length,0),287);
 for(const r of ROOMS){
  const parts=helixCeiling(r),y=r.height+r.h;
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
test('four paired trail mounts rest on locally sampled terrain outside the trail envelope',()=>{
 for(const r of EXPLORATION){
  const p=helixTrailPlaque(r,groundSample),[a,b]=r.points;
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),offset=(x,z)=>Math.abs((-dz*(x-a[0])+dx*(z-a[1]))/l);
  assert.ok(p.span>2.52&&p.span>2.16);
  assert.ok((a[0]-p.x)*Math.sin(p.yaw)+(a[1]-p.z)*Math.cos(p.yaw)>4);
  for(const f of p.feet){
   assert.equal(f.y,groundSample(f.x,f.z));
   assert.ok(p.y-f.y>1.3);
   assert.ok(offset(f.x,f.z)>r.width*.5+.33);
  }
 }
});
