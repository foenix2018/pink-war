import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,CHAMBER,LIFT,buildCollisions,HEIGHTS} from '../dist/m08-layout.js';
import {janusRoofBands,janusRingSections,renderJanusOverhead} from '../dist/m08-joint-roofs.js';

test('JANUS cladding and collision bands share the exact geometry and open slots',()=>{
 const roofs=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='toiture');
 for(const a of AREAS.filter(a=>a.roof)){
  const same=roofs.filter(c=>c.x-c.hx===a.x1&&c.x+c.hx===a.x2&&Math.abs(c.y-a.roof)<1e-8);
  const draw=janusRoofBands(a);
  assert.equal(same.length,draw.length,a.id);
  for(const [i,s] of draw.entries()){
   assert.equal(s.from,same[i].z-same[i].hz);
   assert.equal(s.to,same[i].z+same[i].hz);
   if(s.open)assert.ok(same.every(c=>c.z+c.hz<=s.open[0]||c.z-c.hz>=s.open[1]),a.id);
  }
 }
});

test('overhead frames remain mounted clear of passages and the service lift',()=>{
 const M=new Proxy({},{get:(_,k)=>k});
 const runs=[],draw=low=>renderJanusOverhead({AREAS,CHAMBER,LIFT,M,piece:(...p)=>runs.push(p),low});
 const low=draw(true),ld=runs.length;
 const full=draw(false);
 assert.equal(Object.keys(low).length,8);
 assert.ok(runs.length>2*ld);
 assert.ok(full.archives>low.archives&&low.ateliers>100);
 for(const [,x,y,z,dx,dy,dz] of runs){
  assert.ok([x,y,z,dx,dy,dz].every(Number.isFinite));
  assert.ok(y>=4.10);
  if(x>-98&&x<-5&&z>32&&z<58)assert.ok(y>HEIGHTS.passerelle+2.55);
 }
 assert.ok(janusRingSections(CHAMBER,false).every(p=>p.z<CHAMBER.z+CHAMBER.r*.90));
 assert.ok(!runs.some(([,x,y,z])=>x>=76&&x<=98&&z>=LIFT.z-LIFT.hz&&z<=LIFT.z+LIFT.hz&&y>10));
});

test('JANUS wall liners only occupy solid wall runs and leave door frames free',async()=>{
 const {JANUS_LINER_RUNS,renderJanusWallLiners}=await import('../dist/m08-joint-roofs.js');
 const walls=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='wall');
 for(const r of JANUS_LINER_RUNS){
  const along=r.axis,normal=along==='x'?'z':'x',extent=along==='x'?'hx':'hz';
  assert.ok(walls.some(w=>Math.abs(w[normal]-r.fixed)<.002&&w[along]-w[extent]<=r.start&&w[along]+w[extent]>=r.end),r.id);
 }
 let n=0;const m=new Proxy({},{get:(_,k)=>k});
 assert.equal(renderJanusWallLiners({M:m,piece:()=>n++,low:true}),n);assert.ok(n>100);
});
