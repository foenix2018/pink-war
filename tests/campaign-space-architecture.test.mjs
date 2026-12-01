import test from 'node:test';
import assert from 'node:assert/strict';
import * as M15 from '../dist/m15-layout.js';
import {spacePlan,spaceCollisions,renderM15Spaces} from '../dist/m15-spaces.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {renderCampaignSpaces} from '../dist/campaign-space-render.js';
const dist=(c,x,z)=>Math.hypot(Math.max(0,Math.abs(c.x-x)-c.hx),Math.max(0,Math.abs(c.z-z)-c.hz));
function flood(f,cols,start){
 const step=.5,minX=f.x-f.w/2,minZ=f.z-f.d/2,nx=Math.floor(f.w/step)+1,nz=Math.floor(f.d/step)+1;
 const local=cols.filter(c=>c.y<f.height+1.8&&c.y+c.height>f.height+.12&&Math.abs(c.x-f.x)<f.w/2+c.hx+1&&Math.abs(c.z-f.z)<f.d/2+c.hz+1);
 const blocked=(x,z)=>local.some(c=>Math.abs(c.x-x)<c.hx+.55&&Math.abs(c.z-z)<c.hz+.55);
 const ix=x=>Math.round((x-minX)/step),iz=z=>Math.round((z-minZ)/step),index=(x,z)=>z*nx+x;
 const sx=ix(start.x),sz=iz(start.z),q=[[sx,sz]],seen=new Set([index(sx,sz)]);
 assert.ok(!blocked(minX+sx*step,minZ+sz*step),f.id+' start blocked');
 for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){if(a<0||b<0||a>=nx||b>=nz||seen.has(index(a,b))||blocked(minX+a*step,minZ+b*step))continue;seen.add(index(a,b));q.push([a,b]);}}
 return (x,z)=>seen.has(index(ix(x),iz(z)));
}
test('M15 all nine main zones have actual structural subdivision and furnishing; four research objectives moved inside',()=>{
 const p=spacePlan(),cols=m15WorldCollisions();
 assert.equal(p.rooms.length,18);assert.equal(p.shelters.length,8);assert.equal(p.cover.length,32);assert.equal(p.doors.length,46);
 for(const f of M15.FLOORS)assert.ok([...p.rooms,...p.shelters].some(r=>r.room===f.id),f.id);
 for(const r of p.rooms){assert.ok(p.walls.some(w=>w.id===r.id+'-ceiling'));assert.ok(p.furniture.some(f=>f.id.startsWith(r.id+'-furn-')));}
 for(const c of [...spaceCollisions(),...M15.RESEARCH_STATIONS])assert.ok(cols.some(o=>o.id===c.id),c.id);
 assert.equal(M15.RESEARCH_STATIONS.length,4);assert.equal(M15.INTERACTIONS.length,23);
 for(const it of M15.INTERACTIONS.filter(p=>p.station)){
  assert.ok(p.rooms.some(r=>Math.abs(r.x-it.x)<r.w/2&&Math.abs(r.z-it.z)<r.d/2),it.id);
  assert.ok(Math.hypot(it.x-it.station.x,it.z-it.station.z)<it.radius);
 }
 const newCols=[...spaceCollisions(),...M15.RESEARCH_STATIONS];
 for(const path of M15.GUIDES)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.25));
  for(let j=0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;for(const c of newCols){if(c.y>=y+1.85||c.y+c.height<=y+.1)continue;assert.ok(dist(c,x,z)>=.58,c.id);}}
 }
});
for(const n of [13,14,15,16,17,18,19,20])test('M'+n+' actual door approach, accessible interior, render/physics matching',async()=>{
 const L=n===15?M15:await import('../dist/m'+n+'-layout.js');
 const p=n===15?spacePlan():L.chapterSpaces(),cols=n===15?m15WorldCollisions():L.buildCollisions(),walls=new Map(),api={box(x,y,z,w,h,d,m){assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);walls.set([x,y,z,w,h,d].join(':'),m);},beam(){},sign(){},light(){},floors:L.FLOORS};
 if(n===15)renderM15Spaces(p,api);else renderCampaignSpaces(p,api);
 for(const w of p.walls){assert.ok(walls.has([w.x,w.y+w.h/2,w.z,w.w,w.h,w.d].join(':')),w.id);assert.ok(cols.some(o=>o.id===w.id),w.id);}
 for(const f of L.FLOORS){
  const spaces=[...p.rooms,...p.shelters].filter(s=>s.room===f.id);if(!spaces.length)continue;
  const start=L.INTERACTIONS.find(p=>Math.abs(p.x-f.x)<f.w/2&&Math.abs(p.z-f.z)<f.d/2&&Math.abs(p.y-f.height)<1)||f;
  const can=flood(f,cols,start);
  for(const s of spaces){const d=p.doors.find(d=>d.id===s.id+'-door');assert.ok(d,s.id);const qx=d.axis==='z'?Math.sign(s.x-d.x):0,qz=d.axis==='x'?Math.sign(s.z-d.z):0;assert.ok(can(d.x+qx*1.35,d.z+qz*1.35),s.id);}
 }
});

test('M15 precise physical geometry and fully equipped reactor suites',()=>{
 const p=spacePlan(),parts=spaceCollisions(),calls=[];
 renderM15Spaces(p,{box(...v){calls.push(v)},beam(){},sign(){},light(){},compact:false});
 for(const c of parts)assert.ok(calls.some(([x,y,z,w,h,d])=>Math.abs(x-c.x)<1e-8&&Math.abs(z-c.z)<1e-8&&Math.abs(y-c.y-c.height/2)<1e-8&&Math.abs(w-2*c.hx)<1e-8&&Math.abs(d-2*c.hz)<1e-8&&Math.abs(h-c.height)<1e-8),c.id);
 for(const room of p.rooms)assert.equal(p.furniture.filter(f=>f.id.startsWith(room.id+'-furn-')).length,2,room.id);
 assert.ok(parts.some(p=>p.id.includes('-door-part-')));
 assert.equal(M15.INTERACTIONS.length,23);
});

test('M16 medical, archives, service workshops, escape and three service yards are furnished and reachable',async()=>{
 const L=await import('../dist/m16-layout.js'),p=L.chapterSpaces(),cols=L.buildCollisions();
 assert.equal(p.rooms.length,16);assert.equal(p.shelters.length,6);assert.equal(p.omitted.length,0);assert.equal(L.INTERACTIONS.length,22);
 for(const [id,kind] of [['archives','archive'],['medical','medical'],['maintenance','bench'],['tunnel','control']]){
  const rooms=p.rooms.filter(s=>s.room===id);assert.equal(rooms.length,3,id);assert.ok(rooms.every(s=>s.kind===kind),id);
 }
 for(const f of [...L.FLOORS,...L.TERRACES]){
  const start=L.INTERACTIONS.find(p=>Math.abs(p.x-f.x)<f.w/2&&Math.abs(p.z-f.z)<f.d/2)||f,can=flood(f,cols,start);
  for(const s of [...p.rooms,...p.shelters].filter(s=>s.room===f.id)){
   const d=p.doors.find(d=>d.id===s.id+'-door'),qx=d.axis==='z'?Math.sign(s.x-d.x):0,qz=d.axis==='x'?Math.sign(s.z-d.z):0;
   assert.ok(can(d.x+qx*1.35,d.z+qz*1.35),s.id);
  }
 }
});
