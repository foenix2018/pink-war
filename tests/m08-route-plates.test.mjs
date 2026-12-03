import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCollisions,DOORS,HELIX_BUILDING} from '../dist/m08-layout.js';
import {M08_ROUTE_SUPPORTS,M08_ROUTE_PLATES,JANUS_FACADE_PLATE,M08_LIFT_WAYFINDING,m08ReaderArrow} from '../dist/m08-route-plates.js';

test('JANUS signs fit the lintels of the authored openings and face the reading approach',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='wall');
 for(const p of M08_ROUTE_PLATES){
  const s=M08_ROUTE_SUPPORTS[p.id],axis=s.axis,normal=axis==='x'?'z':'x',extent=axis==='x'?'hx':'hz';
  const w=walls.filter(w=>Math.abs(w[normal]-s.fixed)<.002);
  assert.ok(w.some(w=>Math.abs(w[axis]+w[extent]-(s.centre-s.width/2))<.002),p.id+' left jamb');
  assert.ok(w.some(w=>Math.abs(w[axis]-w[extent]-(s.centre+s.width/2))<.002),p.id+' right jamb');
  assert.ok(p.y-p.h/2-.06>s.height&&p.y+p.h/2+.06<s.top,p.id+' no overlap with opening or edge');
  assert.ok(Math.abs(p[axis]-s.centre)+p.w/2+.06<s.width/2,p.id+' row within supports');
  assert.ok(Math.abs(Math.abs(p[normal]-s.fixed)-.235)<.00001,p.id+' tabs meet lintel');
  const dx=p.approach[0]-p.x,dz=p.approach[1]-p.z;
  assert.ok((dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.hypot(dx,dz)>.93,p.id+' face seen at approach');
 }
});

test('JANUS facade plaque stays in a solid bay, and the lift arrow uses reader axes',()=>{
 const p=JANUS_FACADE_PLATE;
 assert.ok(p.y-p.h/2>p.band[0]&&p.y+p.h/2<p.band[1]);
 assert.ok(p.w+.12<4);
 assert.ok(p.z-HELIX_BUILDING.z2<.06);
 assert.equal(m08ReaderArrow(M08_LIFT_WAYFINDING),'←');
 const lift=M08_LIFT_WAYFINDING;
 assert.ok(lift.approach[0]>lift.x);
 assert.ok(lift.z>-40&&lift.z<20);
});

test('archive service room never blocks the straight walk or sightline to the north gallery',async()=>{
 const {JANUS_GALLERY_APPROACH:p,midChapterSpaces}=await import('../dist/m08-layout.js');
 const w=buildCollisions({open:DOORS.map(d=>d.id)}).filter(o=>o.kind?.startsWith('chapter'));
 assert.ok(midChapterSpaces().shelters.some(s=>s.room==='archives'),'keep a usable archive room outside the approach');
 assert.ok(w.every(o=>Math.abs(o.x-p.x)>=o.hx+p.hx||Math.abs(o.z-p.z)>=o.hz+p.hz||o.y>=p.height));
});
