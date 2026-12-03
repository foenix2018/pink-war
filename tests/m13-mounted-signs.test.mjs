import test from 'node:test';
import assert from 'node:assert/strict';
import {ANNEXES,RAMPS,ROOMS,Y} from '../dist/m13-layout.js';
import {annexFascia,labCeilingFixtures,roomThreshold} from '../dist/m13-mounted-signs.js';

function faceFits(m,p){
 const dx=p.x-m.x,dz=p.z-m.z,nx=Math.sin(p.yaw),nz=Math.cos(p.yaw);
 assert.ok(Math.abs(dx*nz-dz*nx)+(p.w+.018)/2<m.w/2,p.title);
 assert.ok(Math.abs(p.y-m.y)+(p.h+.018)/2<m.h/2,p.title);
 const d=dx*nx+dz*nz;assert.ok(d>m.d/2&&d-m.d/2<.041,p.title);
}
test('three rooms: both plaques fit their anchored header and face opposite directions',()=>{
 for(const r of ROOMS){
  const {mount:m,signs:[a,b]}=roomThreshold(r,Y);
  assert.ok(m.w>8&&m.w<8.4);
  assert.ok(m.y-m.h/2>Y+3.45);
  assert.ok(m.y+m.h/2<Y+r.h);
  assert.equal(b.yaw-a.yaw,Math.PI);
  faceFits(m,a);faceFits(m,b);
  assert.equal(a.yaw,r.id==='archives'?Math.PI/2:0);
 }
});
test('four annex plaques face the actual incoming ramps and stay within the fascia',()=>{
 for(const [i,f] of ANNEXES.entries()){
  const {mount,sign:s}=annexFascia(f);faceFits(mount,s);const r=RAMPS[i];
  const ax=r.axis==='x'?r.from:(r.x1+r.x2)/2,az=r.axis==='z'?r.from:(r.z1+r.z2)/2;
  const dx=ax-s.x,dz=az-s.z;
  assert.ok((dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw))/Math.hypot(dx,dz)>.86,s.title);
 }
});
test('nine fitted light housings and two service runs per room remain beneath the roof',()=>{
 for(const r of ROOMS){
  const c=labCeilingFixtures(r,Y);
  assert.equal(c.filter(p=>p.m==='warm'||p.m==='blue').length,3);
  assert.equal(c.filter(p=>p.d>r.d-6&&p.m==='dark').length,2);
  assert.ok(c.some(p=>p.y+p.h/2>Y+r.h));
  for(const p of c){
   assert.ok(p.y+p.h/2<Y+r.h+.7);
   assert.ok(p.y-p.h/2>=Y+r.h-.55);
   assert.ok(Math.abs(p.x-r.x)+p.w/2<r.w/2);
   assert.ok(Math.abs(p.z-r.z)+p.d/2<r.d/2);
  }
 }
});
