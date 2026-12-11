import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {dawnBuildingPlan} from '../dist/m20-dawn-buildings.js';
import {morningFacadeTier,planMorningFacade,facadePose,facadeGlassGeometry} from '../dist/m20-morning-facades.js';

test('close buildings use window families on three sides and farther ones use simplified façades',()=>{
 assert.equal(morningFacadeTier(0,7),'near');
 assert.equal(morningFacadeTier(2,7),'medium');
 assert.equal(morningFacadeTier(3,7),null);
 assert.equal(morningFacadeTier(0,14),null);
 for(const i of [9,10,11]){
  const top=25,{at}=dawnBuildingPlan(i,-20,-55,12,10,top);
  const a=planMorningFacade({i,at,top,stories:6,detail:'near'});
  const b=planMorningFacade({i,at,top,stories:6,detail:'medium'});
  assert.equal(new Set(a.panes.map(p=>p.side)).size,3);
  assert.equal(new Set(b.panes.map(p=>p.side)).size,1);
  assert.equal(b.rooftop.length,0);
  assert.ok(a.rooftop.length>0&&a.surround.length>a.panes.length);
  assert.ok(a.panes.length+b.panes.length<110);
  assert.equal(a.style,i%3);
  for(const p of [...a.panes,...a.surround]){
   const t=facadePose(at,p),r=at(p.y),sgn=p.side==='left'?-1:1;
   assert.ok([...t.pos,...t.rot,...t.scale].every(Number.isFinite));
   assert.ok(t.scale.every(v=>v>0));
   if(p.side==='front')assert.ok(t.pos[2]>r.z+r.d/2&&t.pos[2]<r.z+r.d/2+.63);
   else assert.ok(sgn*(t.pos[0]-r.x)>r.w/2);
  }
  for(const p of a.rooftop){
   const r=at(top);
   assert.ok(Math.abs(p.x-r.x)+p.w/2<=r.w/2&&Math.abs(p.z-r.z)+p.d/2<=r.d/2);
  }
 }
});
test('glazing uses two front-facing triangles per panel, separated from its supporting surface',()=>{
 const top=25,{at}=dawnBuildingPlan(3,-20,-55,12,10,top);
 const a=planMorningFacade({i:3,at,top,stories:6,detail:'near'});
 const g=facadeGlassGeometry(T,at,a.panes),positions=g.getAttribute('position'),normals=g.getAttribute('normal');
 assert.equal(positions.count,a.panes.length*6);
 for(let i=0;i<positions.count;i++){
  const p=a.panes[Math.floor(i/6)],r=at(positions.getY(i)),sign=p.side==='left'?-1:1;
  const depth=p.side==='front'?positions.getZ(i)-r.z-r.d/2:sign*(positions.getX(i)-r.x)-r.w/2;
  assert.ok(depth>.06&&depth<.073);
  assert.ok(p.side==='front'?normals.getZ(i)>.80:sign*normals.getX(i)>.80);
 }
 g.dispose();
});
