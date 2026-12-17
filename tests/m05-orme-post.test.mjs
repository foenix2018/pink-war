import test from 'node:test';
import assert from 'node:assert/strict';
import {DOORS,INTERACTIONS,roomAt} from '../dist/ligne9-layout.js';
import {ORME_RELAY_FIXING,finishOrmePost,finishOrmeRelay} from '../dist/m05-orme-post.js';
const M=new Proxy({},{get:(_,key)=>key});
test('Orme relay stays anchored in its authored room and original interaction radius',()=>{
 const r=INTERACTIONS.find(i=>i.id==='relais-orme');
 assert.equal(roomAt(ORME_RELAY_FIXING.x,ORME_RELAY_FIXING.z),'orme');
 assert.ok(Math.hypot(r.x-ORME_RELAY_FIXING.x,r.z-ORME_RELAY_FIXING.z)<r.radius);
 assert.deepEqual([r.x,r.z],[21.4,92]);
 assert.equal(ORME_RELAY_FIXING.yaw,Math.PI/2);
});
for(const low of [false,true])test('Orme trim leaves the full door at both graphics profiles: '+low,()=>{
 const door=DOORS.find(d=>d.id==='orme'),trim=[],floor=[],parts=[];
 const features=finishOrmePost(M,{floorRect:(...a)=>floor.push(a),piece:(...a)=>trim.push(a)},low);
 assert.equal(new Set(features).size,10);
 for(const [,x,y,z,w,h,d] of trim){
  if(Math.abs(x-door.fixed)>=w/2||y>=door.height||y+h<=.1)continue;
  assert.ok(Math.abs(z-door.centre)>=d/2+1.5,'no trim inside clear doorway');
 }
 assert.ok(floor.every(([m,,,,,y])=>y<=.024));
 finishOrmeRelay(M,(...a)=>parts.push(a),low);
 assert.ok(parts.length>15);
});
