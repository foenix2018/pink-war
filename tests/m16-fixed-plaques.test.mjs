import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,EXPLORATION,groundSample} from '../dist/m16-layout.js';
import {memoryRoomDoor,memoryCeiling,memoryTrailPlaque,SIGNATURE_CASING} from '../dist/m16-fixed-plaques.js';
import {renderSignature} from '../dist/m16-signature.js';

test('six room labels sit on real lintels facing the path of approach',()=>{
 const incoming={archives:[-127,70],medical:[-67,70],memory:[-45,24],maintenance:[6,0],security:[30,-42],tunnel:[105,-7]};
 for(const r of ROOMS){
  const {housing:m,signs}=memoryRoomDoor(r);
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
test('both portal orientations carry two correctly facing physical plaques and banner rods',()=>{
 const c=SIGNATURE_CASING;
 for(const alongX of [true,false]){
  const frame={x:2,y:12,z:4,span:9,depth:3.4,main:true,alongX,title:'MÉMOIRES',sub:'PINK',sector:'memory',color:'pink'};
  const boxes=[],plates=[],banners=[];
  renderSignature({frames:[frame]},{box:(...a)=>boxes.push(a),tube:()=>{},beam:()=>{},sign:(...a)=>plates.push(a),banner:(...a)=>banners.push(a)});
  assert.equal(plates.length,2);assert.equal(banners.length,2);
  assert.ok(boxes.some(b=>b[1]===12+c.y&&b[4]===c.h&&(alongX?b[5]:b[3])===c.w));
  assert.ok(c.y+c.h/2>4.66-.38/2,'fascia overlaps the load-bearing beam');
  for(const [i,p] of plates.entries()){
   const ext=i===0?1:-1,axis=alongX?p[1]-2:p[3]-4;
   assert.ok(Math.abs(axis-ext*c.face)<.001);
   const yaw=p.at(-1).yaw;assert.ok(Math.abs((alongX?Math.sin(yaw):Math.cos(yaw))-ext)<.001);
   assert.ok(p[4]+.018<c.w&&p[5]+.018<c.h);assert.equal(p.at(-1).mounted,true);
  }
  assert.equal(boxes.filter(b=>Math.abs(b[1]-16.49)<.001&&b[4]===.08).length,2);
 }
});
test('five ceilings keep the memorial canopy open and all fixtures inside the room envelope',()=>{
 for(const r of ROOMS){
  const parts=memoryCeiling(r),y=r.height+r.h;
  if(r.id==='memory'){assert.deepEqual(parts,[]);continue;}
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
test('all four pairs of supports sit off the trail and on locally sampled terrain',()=>{
 for(const r of EXPLORATION){
  const p=memoryTrailPlaque(r,groundSample),[a,b]=r.points;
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
