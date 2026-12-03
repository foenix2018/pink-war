import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORATION,ROOMS,WALLS,groundSample} from '../dist/m20-layout.js';
import {finaleDoor,finaleCeiling,finaleWallPlaque,finaleTrailPlaque} from '../dist/m20-finale-fixtures.js';

test('six finale thresholds follow the walk direction and each plate fits its lintel',()=>{
 const incoming={'sector-1':[-140,61],'sector-2':[-87,35],'sector-3':[-60,-18],'sector-4':[-8,-45],'sector-5':[20,18],'sector-7':[105,-18]};
 for(const r of ROOMS){
  const {housing:m,signs}=finaleDoor(r);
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
test('all wall plaques and their housings stay entirely within an opaque bay',()=>{
 let faces=0;
 for(const w of WALLS){
  const i=Number(w.id.split('-')[1]),len=Math.max(w.w,w.d),count=Math.ceil(len/3.25),step=len/count;
  for(let j=0;j<count;j++){
   const glass=[3,4,7].includes(i)&&j%3!==0,s=finaleWallPlaque(i,j,step,glass);
   if(glass)assert.equal(s,null,w.id);
   if(!s)continue;
   faces+=2;
   assert.ok(s.w+.018<s.backW&&s.backW<step-.12);
   assert.ok(s.h+.018<s.backH&&s.localY+s.backH/2<w.h-.3);
   assert.ok(.03<s.depth-(.258+.07)&&s.depth-(.258+.07)<.041);
  }
 }
 assert.equal(faces,96);
});
test('lighting is held under both raised and flat roofs and the sweep stays open',()=>{
 const c=new Set(['pink','warm','blue']);
 assert.equal(ROOMS.reduce((n,r)=>n+finaleCeiling(r).length,0),282);
 for(const r of ROOMS){
  const parts=finaleCeiling(r),y=r.height+r.h,lights=parts.filter(p=>c.has(p.m));
  const pitched=['sector-3','sector-7'].includes(r.id);
  assert.equal(lights.length,3);
  assert.equal(parts.filter(p=>p.h>2.5).length,pitched?6:0);
  assert.ok(parts.some(p=>p.y+p.h/2>=y));
  for(const p of parts){
   assert.ok(Math.abs(p.x-r.x)+p.w/2<r.w/2);
   assert.ok(Math.abs(p.z-r.z)+p.d/2<r.d/2);
   assert.ok(p.y+p.h/2<y+(pitched?2.45:.50));
   assert.ok(p.y-p.h/2>r.height+6.3);
  }
 }
});
test('all four side tracks remain open beside terrain-sampled two-foot mounts',()=>{
 for(const r of EXPLORATION){
  const p=finaleTrailPlaque(r,groundSample),[a,b]=r.points;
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
