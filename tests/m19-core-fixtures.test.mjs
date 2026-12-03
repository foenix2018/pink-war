import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORATION,ROOMS,groundSample} from '../dist/m19-layout.js';
import {coreRoomDoor,coreCeiling,coreTrailPlaque} from '../dist/m19-core-fixtures.js';

test('eight core thresholds face the correct approach and each plate fits its lintel',()=>{
 const incoming={'sector-1':[-92,100],'sector-2':[-65,42],'sector-3':[-12,15],'sector-4':[15,79],'sector-5':[78.5,105],'sector-6':[105,42],'sector-7':[105,-58],'sector-8':[42,-85]};
 for(const r of ROOMS){
  const {housing:m,signs}=coreRoomDoor(r);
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
test('pendants are roof-supported, outside standing clearance, and keep a distinct relay palette',()=>{
 const palette=new Set(['warm','blue','green','violet']);
 assert.equal(ROOMS.reduce((n,r)=>n+coreCeiling(r).length,0),424);
 for(const r of ROOMS){
  const parts=coreCeiling(r),y=r.height+r.h,lights=parts.filter(p=>palette.has(p.m));
  assert.equal(lights.length,3);
  assert.ok(parts.some(p=>p.y+p.h/2>=y));
  assert.ok(parts.some(p=>p.h>=2.7&&p.y+p.h/2>=y));
  for(const p of parts){
   assert.ok(Math.abs(p.x-r.x)+p.w/2<r.w/2);
   assert.ok(Math.abs(p.z-r.z)+p.d/2<r.d/2);
   assert.ok(p.y+p.h/2<y+.36);
   assert.ok(p.y-p.h/2>r.height+8);
  }
 }
 assert.deepEqual(['sector-2','sector-3','sector-4'].map(id=>coreCeiling(ROOMS.find(r=>r.id===id)).find(p=>palette.has(p.m)).m),['blue','green','warm']);
});
test('four paired trail mounts rest on locally sampled terrain outside the trail envelope',()=>{
 for(const r of EXPLORATION){
  const p=coreTrailPlaque(r,groundSample),[a,b]=r.points;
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
