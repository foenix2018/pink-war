import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,EXPLORATION,groundSample} from '../dist/m15-layout.js';
import {mountainRoomDoor,mountainCeiling,trailWayfinding} from '../dist/m15-fixed-plaques.js';

test('five lab plates are fixed to door lintels and face arrivals without clipping trim',()=>{
 const incoming={lab:[-110,0],archives:[-110,-78],pods:[-59,-100],data:[32,-100],destruct:[97,-100]};
 for(const r of ROOMS){
  const {housing:m,signs}=mountainRoomDoor(r);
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
test('four rooms have fitted service ceilings; the open pod hall has no artificial slab',()=>{
 for(const r of ROOMS){
  const parts=mountainCeiling(r),y=r.height+r.h;
  if(r.id==='pods'){assert.deepEqual(parts,[]);continue;}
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
test('four trail plates face the incoming path, are anchored to local terrain and off its centreline',()=>{
 for(const r of EXPLORATION){
  const p=trailWayfinding(r,groundSample),[a,b]=r.points;
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const offset=(x,z)=>Math.abs((-dz*(x-a[0])+dx*(z-a[1]))/l);
  assert.ok(offset(p.x,p.z)>r.width*.5+.65);
  assert.ok((a[0]-p.x)*Math.sin(p.yaw)+(a[1]-p.z)*Math.cos(p.yaw)>4);
  assert.ok(p.span>2.52&&p.span>2.16);
  for(const f of p.feet){
   assert.equal(f.y,groundSample(f.x,f.z));
   assert.ok(p.y-f.y>1.3);
   assert.ok(offset(f.x,f.z)>r.width*.5+.33);
  }
 }
});
