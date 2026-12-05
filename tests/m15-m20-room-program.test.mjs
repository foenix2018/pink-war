import test from 'node:test';
import assert from 'node:assert/strict';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {furnitureParts} from '../dist/m14-room-props.js';
import {spacePlan} from '../dist/m15-spaces.js';
for(const [chapter,expected] of [[15,44],[16,22],[17,12],[18,16],[19,17],[20,13]]){
 test('N'+chapter+' uses localized furniture but keeps the actual openings and conservative collision envelopes',async()=>{
  const L=await import('../dist/m'+chapter+'-layout.js');
  const rooms=chapter===15?spacePlan():L.chapterSpaces();
  const expanded=planLateRooms(rooms,chapter);
  assert.equal(expanded.length,expected);
  assert.ok(rooms.rooms.every(r=>expanded.some(p=>p.key===r.id)));
  for(const p of expanded){
   const [x,z]=p.door;assert.ok(Number.isFinite(x)&&Number.isFinite(z),p.id);
   for(const a of furnitureParts(p)){
    const scale=p.renderHeight,hd=(Math.abs(Math.cos(a.tilt))*a.d*p.depth*(a.shape==='cyl'?2:1)+Math.abs(Math.sin(a.tilt))*a.h*scale)/2,hh=(Math.abs(Math.cos(a.tilt))*a.h*scale+Math.abs(Math.sin(a.tilt))*a.d*p.depth)/2;
    assert.ok(Math.abs(a.x)+a.w*(a.shape==='cyl'?1:.5)<=.500001,p.id+' width');assert.ok(Math.abs(a.z)*p.depth+hd<=p.depth*.5+.0001,p.id+' depth');assert.ok(a.y*scale-hh>=-.0001&&a.y*scale+hh<=p.h+.0001,p.id+' height');
   }
  }
 });
}
