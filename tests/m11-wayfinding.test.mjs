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

test('facade bands cannot cover a district plaque or its frame from the street',()=>{
 const plaques=vesperDistrictSigns(BUILDINGS);
 for(const p of plaques){
  const [x,y,z]=p.at,relative=y-p.baseY;
  for(const band of p.bands){
   assert.ok(Math.abs(relative-band)+1e-8>=.068+(p.h+.08)/2+.09,p.id);
   // Across the projecting cornice, trace the real player-height line of sight
   // from the authored reading approach to the upper corners of the painted face.
   const nx=Math.sin(p.yaw),nz=Math.cos(p.yaw),[ax,az]=p.approach;
   const a=(ax-x)*nx+(az-z)*nz;
   assert.ok(a>.08,p.id);
   for(const atY of [y-p.h/2-.04,y+p.h/2+.04]){
    const f=(.060+.068-.052)/a,sy=atY+(p.baseY+1.65-atY)*f;
    assert.ok(Math.abs(sy-p.baseY-band)>.068,p.id);
   }
  }
 }
 const civil=plaques.find(s=>s.id==='civils');
 assert.ok(civil.at[1]<civil.baseY+civil.requestedY-.2);
 assert.ok(civil.at[1]-civil.h/2-.04>civil.baseY+2.55);
});
