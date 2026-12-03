import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILDINGS} from '../dist/m11-layout.js';
import {vesperDistrictSigns,VESPER_EDGE_SIGNS,VESPER_TRIAGE_PLATE} from '../dist/m11-wayfinding.js';

test('city plaques follow real building faces, solid bands, and first reading approaches',()=>{
 for(const p of vesperDistrictSigns(BUILDINGS)){
  const [x,y,z]=p.at,along=p.face==='east'?x:z;
  assert.ok(Math.abs(along-p.wall-.052)<1e-8,p.id);
  assert.ok(Math.abs(p.along)+p.w/2+.065<p.span/2,p.id);
  assert.ok(y-p.h/2-.04>p.baseY+2.55&&y+p.h/2+.04<Math.min(p.baseY+4.15,p.baseY+p.wallHeight),p.id);
  const dx=p.approach[0]-x,dz=p.approach[1]-z;
  assert.ok((dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.hypot(dx,dz)>.58,p.id);
 }
});
test('dam and landing plaques stay within their supported band, triage above walking clearance',()=>{
 for(const p of VESPER_EDGE_SIGNS){
  assert.ok(Math.abs(p.at[2]-p.face-.052)<1e-8);
  assert.ok(p.at[1]-p.h/2-.04>p.loY&&p.at[1]+p.h/2+.04<p.hiY);
 }
 const p=VESPER_TRIAGE_PLATE;
 assert.ok(p.mountY-p.h/2-.04>2.12&&p.w+.10<p.span);
});
