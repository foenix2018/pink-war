import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORATION,FLOORS,ROOMS,groundSample} from '../dist/m17-layout.js';
import {cityDoor,cityCeiling,cityTrailPlaque,streetPlaques,urbanDrainLayout} from '../dist/m17-city-fixtures.js';

test('entrance plates fit their lintels and face the three actual district approaches',()=>{
 const incoming={'sector-3':[-70,-12],'sector-4':[-15,-35],'sector-5':[10,-91]};
 for(const r of ROOMS){
  const {housing:m,signs}=cityDoor(r);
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
test('each enclosed district has fitted conduits and three luminaires below its ceiling',()=>{
 assert.equal(ROOMS.reduce((n,r)=>n+cityCeiling(r).length,0),123);
 for(const r of ROOMS){
  const parts=cityCeiling(r),y=r.height+r.h;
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
test('markers face into the entry side; low drainage hardware stays off the road axes',()=>{
 const incoming={'sector-0':[-145,133],'sector-1':[-145,64],'sector-2':[-93,45],'sector-6':[83,-115],'sector-7':[105,-65]};
 assert.equal(streetPlaques().length,5);
 for(const p of streetPlaques()){
  const [x,z]=incoming[p.id];
  assert.ok((x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw)>1,p.id);
 }
 const drains=urbanDrainLayout(FLOORS);
 assert.equal(drains.length,12);
 for(const p of drains){
  const f=FLOORS.find(f=>f.id===p.sector);
  assert.ok(Math.abs(p.x-f.x)>5.5&&Math.abs(p.z-f.z)>7);
  assert.ok(Math.abs(p.x-f.x)+1<f.w/2&&Math.abs(p.z-f.z)+1<f.d/2);
  assert.ok(Math.abs(groundSample(p.x,p.z)-f.height)<.01);
 }
});
test('all four side-route signs sit beyond their trail width with terrain-sampled feet',()=>{
 for(const r of EXPLORATION){
  const p=cityTrailPlaque(r,groundSample),[a,b]=r.points;
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),offset=(x,z)=>Math.abs((-dz*(x-a[0])+dx*(z-a[1]))/l);
  assert.ok(p.span>2.58&&p.span>1.88);
  assert.ok((a[0]-p.x)*Math.sin(p.yaw)+(a[1]-p.z)*Math.cos(p.yaw)>4);
  for(const f of p.feet){
   assert.equal(f.y,groundSample(f.x,f.z));
   assert.ok(p.y-f.y>1.3);
   assert.ok(offset(f.x,f.z)>r.width*.5+.33);
  }
 }
});
