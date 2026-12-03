import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCollisions,DOORS } from '../dist/m06-layout.js';
import { M06_THRESHOLDS,M06_THRESHOLD_PLATES } from '../dist/m06-threshold-plates.js';

test('foundry labels stay on the actual lintels and face each reading approach',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='wall'&&c.look==='brick');
 for(const [id,s] of Object.entries(M06_THRESHOLDS)){
   const tangent=s.axis,normal=tangent==='x'?'z':'x',extent=k=>k==='x'?'hx':'hz';
   const at=walls.filter(w=>Math.abs(w[normal]-s.fixed)<.002);
   const from=s.centre-s.width/2,to=s.centre+s.width/2;
   assert.ok(at.some(w=>Math.abs(w[tangent]+w[extent(tangent)]-from)<.001),id+' left jamb');
   assert.ok(at.some(w=>Math.abs(w[tangent]-w[extent(tangent)]-to)<.001),id+' right jamb');
   for(const p of M06_THRESHOLD_PLATES.filter(p=>p.id===id)){
     const clearance=.09;
     assert.ok(p[tangent]-p.w/2-clearance>=from&&p[tangent]+p.w/2+clearance<=to,id+' frame fits lintel');
     assert.ok(p.y-p.h/2-clearance>s.bottom&&p.y+p.h/2+clearance<s.top,id+' frame above clear opening');
     assert.ok(Math.abs((p[normal]-s.fixed)*p.side-.244)<1e-8,id+' anchored to wall face');
     const delta=[p.approach[0]-p.x,p.approach[1]-p.z];
     const dot=delta[0]*Math.sin(p.yaw)+delta[1]*Math.cos(p.yaw);
     assert.ok(dot/Math.hypot(...delta)>.9,id+' plate reads from the real approach');
   }
 }
 assert.equal(new Set(M06_THRESHOLD_PLATES.map(p=>p.id+':'+p.side)).size,7);
});
