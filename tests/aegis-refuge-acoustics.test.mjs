import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_VENTS,refugeRoom,refugeSurface,mixRefuge} from '../dist/aegis-refuge-acoustics.js';
test('AEGIS ventilation: thirteen unique wall-mounted sources on three physical decks',()=>{
 assert.equal(REFUGE_VENTS.length,13);
 assert.equal(new Set(REFUGE_VENTS.map(v=>v.id)).size,13);
 assert.equal(new Set(REFUGE_VENTS.map(v=>v.deck)).size,3);
 for(const v of REFUGE_VENTS){
  assert.ok(Math.abs(v.y-v.deck-3.35)<1e-8);
  assert.ok(Number.isFinite(v.wallZ)&&v.z>v.wallZ&&v.r>0&&v.gain>0);
  const listener={x:v.x,z:v.z+.8,elevation:v.deck};
  const mix=mixRefuge(listener,0);
  assert.ok(mix.sources.some(s=>s.id===v.id),v.id);
  assert.ok(mix.sources.every(s=>s.deck===v.deck));
  assert.ok(mix.sources.length<=2);
 }
});
test('Floor overlap is not treated as a sound source on the wrong deck',()=>{
 const listener={x:12.6,z:19,elevation:0};
 assert.equal(refugeRoom(listener),'bibliotheque');
 assert.ok(mixRefuge(listener,0).sources.some(s=>s.id==='library'));
 assert.ok(mixRefuge(listener,0).sources.every(s=>s.deck===0));
 const lower={...listener,elevation:-4.6};
 assert.equal(refugeRoom(lower),'canteen');
 assert.ok(mixRefuge(lower,0).sources.every(s=>s.deck===-4.6));
});
test('Wall occlusion attenuates and filters an actual recording source',()=>{
 const p={x:18.2,z:19,elevation:-4.6};
 const clear=mixRefuge(p,0).sources.find(s=>s.id==='canteen');
 const blocked=mixRefuge(p,0,{obstacles:[{height:3}],trace:()=>.5}).sources.find(s=>s.id==='canteen');
 assert.ok(clear&&blocked);assert.ok(blocked.level<clear.level*.3);assert.equal(blocked.filter,650);
});
test('Stereo pan follows the actual camera yaw convention',()=>{
 const v=REFUGE_VENTS.find(s=>s.id==='canteen'),p={x:v.x+2,z:v.z,elevation:v.deck};
 assert.ok(Math.abs(mixRefuge(p,Math.PI/2).sources.find(s=>s.id===v.id).pan)<.01);
 assert.ok(mixRefuge(p,Math.PI).sources.find(s=>s.id===v.id).pan>.7);
 assert.ok(mixRefuge(p,0).sources.find(s=>s.id===v.id).pan<-.7);
});
test('Court, service rooms, upper wings and stair surfaces are classified by elevation',()=>{
 assert.equal(refugeRoom({x:3.65,z:33,elevation:-4.6}),'cour');
 assert.equal(refugeSurface({x:3.65,z:33,elevation:-4.6}),'concrete');
 assert.equal(refugeRoom({x:-7.45,z:30.2,elevation:-9.2}),'arsenal');
 assert.equal(refugeSurface({x:-7.45,z:30.2,elevation:-9.2}),'metal');
 assert.equal(refugeSurface({x:6.5,z:22,elevation:-1.8}),'metal');
 assert.equal(refugeRoom({x:-20,z:5,elevation:0}),'aegis-intel');
 assert.equal(refugeRoom({x:-20,z:-7,elevation:0}),'aegis-command');
});
