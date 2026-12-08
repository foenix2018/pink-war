import test from 'node:test';
import assert from 'node:assert/strict';
import {M01_LIGHT_PALETTES,M01_ROOM_PRACTICALS,m01LightingRoom,m01LocalScore} from '../dist/m01-lighting-plan.js';
import {M01_CEILING_ROOMS} from '../dist/m01-ceiling-layout.js';
import {ROOMS} from '../dist/m01-extension-layout.js';
test('every roofed core and extension sector has a distinct light profile; roofs stay outdoors',()=>{
 const ids=[...ROOMS.filter(r=>r.ceiling).map(r=>r.id),...M01_CEILING_ROOMS.map(r=>r.id)];
 assert.deepEqual(Object.keys(M01_LIGHT_PALETTES).sort(),ids.sort());
 for(const r of ROOMS.filter(r=>r.ceiling)){
  const x=(r.x1+r.x2)/2,z=(r.z1+r.z2)/2;
  assert.equal(m01LightingRoom(x,1.67,z)?.id,r.id);
  assert.equal(m01LightingRoom(x,r.ceiling+.35,z),null);
 }
 for(const r of M01_CEILING_ROOMS){
  assert.equal(m01LightingRoom(r.x,1.67,r.z)?.id,r.id);
  assert.equal(m01LightingRoom(r.x,r.roofY+.35,r.z),null);
 }
 for(const [x,z] of [[-89,33],[-45,88],[0,30],[18,-45],[6,-64]])assert.equal(m01LightingRoom(x,1.67,z),null);
});
test('new lights are bounded, attached to valid rooms and never selected from behind their walls',()=>{
 for(const f of M01_ROOM_PRACTICALS){
  const room=m01LightingRoom(f.x,f.y,f.z);
  assert.equal(room?.id,f.room);
  const localEye={x:f.x,y:1.75,z:f.z};
  assert.ok(Number.isFinite(m01LocalScore(f,room,localEye)));
  assert.equal(m01LocalScore(f,{id:'different'},localEye),Infinity);
  assert.equal(m01LocalScore(f,null,localEye),Infinity);
  assert.equal(m01LocalScore(f,room,{...localEye,x:f.x+50}),Infinity);
 }
});
test('a restorable room can receive its own cold or warm palette without changing the map',()=>{
 assert.ok(M01_LIGHT_PALETTES.serveur.tint!==M01_LIGHT_PALETTES.bureau.tint);
 assert.ok(M01_LIGHT_PALETTES.serre.daylight>M01_LIGHT_PALETTES['monte-charge'].daylight);
});
