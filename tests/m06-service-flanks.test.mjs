import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,FLOORS} from '../dist/m06-layout.js';
import {m06ServiceFlankPlans,renderM06ServiceFlanks} from '../dist/m06-service-flanks.js';
const plans=m06ServiceFlankPlans(AREAS);

test('the two types of folded panel do not touch the clerestory, covered bays or approach deck',()=>{
 assert.deepEqual(plans.map(p=>p.bays.length),[3,2]);
 assert.notEqual(plans[0].section.length,plans[1].section.length);
 for(const p of plans){
  const area=AREAS.find(a=>a.id===p.id);
  for(const [i,b] of p.bays.entries()){
   assert.ok(b.y[0]>5.2&&b.y[1]<area.roof-(p.id==='coulee'?3.3:0));
   assert.ok(b.span[0]>.4&&b.span[1]<(p.id==='coulee'?area.z2-area.z1:area.x2-area.x1)-.4);
   assert.ok(i===0||b.span[0]>=p.bays[i-1].span[1]+1);
  }
  assert.ok(p.section[0][0]===0&&p.section.at(-1)[0]===0);
 }
 const ext=plans.map(p=>p.axis[0]===0?[p.anchor[0]-1.12,p.anchor[0],p.anchor[1]-74,p.anchor[1]-6.5]:[-94.3,-61.4,p.anchor[1]-1.03,p.anchor[1]]);
 for(const [x1,x2,z1,z2] of ext){
  assert.ok(FLOORS.every(f=>f.x1>x2||f.x2<x1||f.z1>z2||f.z2<z1));
  assert.ok(DOORS.every(d=>d.axis==='x'?d.fixed<z1||d.fixed>z2:d.fixed<x1||d.fixed>x2));
 }
});

test('both façades are anchored in the wall and their panels face their own yard',()=>{
 const M=Object.fromEntries(['oxidised','corrugated','graphite','steel'].map(k=>[k,k]));
 const points=[];let triangles=0;
 const r=renderM06ServiceFlanks({areas:AREAS,M,quad:(m,a,u,v,t)=>{
  triangles++;assert.ok(m&&t&&[...a,...u,...v].every(Number.isFinite));
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(a[0]>-45)assert.ok(n[0]<0);else assert.ok(n[2]<0);
  points.push(a,a.map((x,i)=>x+u[i]),a.map((x,i)=>x+v[i]));
 }});
 assert.equal(r.bays,5);assert.equal(r.triangles,triangles);assert.ok(triangles>=120&&triangles<200);
 assert.ok(points.some(p=>Math.abs(p[0]-plans[0].anchor[0])<1e-4));
 assert.ok(points.some(p=>Math.abs(p[2]-plans[1].anchor[1])<1e-4));
});
