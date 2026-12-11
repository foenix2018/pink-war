import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTES, height, GRID} from '../dist/m19bis-layout.js';
import {approachGroundSample,partitionApproachTriangle} from '../dist/m19bis-approach-ground.js';

test('approach distinguishes the paved ramp from the walkable gravel embankment',()=>{
 for(const [x,z] of ROUTES[0].points)assert.ok(approachGroundSample(x,z).asphalt<0);
 for(const [x,z] of ROUTES[1].points.slice(1,-1)){
  const s=approachGroundSample(x,z);
  assert.ok(s.asphalt>0&&s.gravel<0,JSON.stringify({x,z,s}));
 }
 assert.ok(approachGroundSample(24,7).gravel>0);
});

test('partition adds no holes, overlap, raised steps or changed slopes at either verge',()=>{
 function area(p){
  let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a.x*b.z-b.x*a.z;}
  return s/2;
 }
 const pt=(x,z)=>({x,z,y:height(x,z),...approachGroundSample(x,z)});
 let mixed=0;
 for(let x=-24;x<14;x+=GRID.step)for(let z=-94;z<28;z+=GRID.step){
  const a=pt(x,z),b=pt(x,z+2),c=pt(x+2,z),d=pt(x+2,z+2);
  for(const tri of [[a,b,c],[c,b,d]]){
   const parts=Object.values(partitionApproachTriangle(tri));
   if(parts.filter(p=>Math.abs(area(p))>1e-10).length>1)mixed++;
   assert.ok(Math.abs(parts.reduce((n,p)=>n+Math.abs(area(p)),0)-2)<1e-8);
   for(const p of parts.flat())assert.ok(Math.abs(p.y-height(p.x,p.z))<1e-7);
  }
 }
 assert.ok(mixed>90);
});
