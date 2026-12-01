import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_VENTS,refugeRoom,refugeSurface,mixRefuge} from '../dist/aegis-refuge-acoustics.js';
test('AEGIS ventilation sources have distinct identifiers and three physical decks',()=>{
 assert.equal(REFUGE_VENTS.length,9);
 assert.equal(new Set(REFUGE_VENTS.map(v=>v.id)).size,9);
 assert.equal(new Set(REFUGE_VENTS.map(v=>v.deck)).size,3);
 for(const v of REFUGE_VENTS){assert.equal(v.y,v.deck+3.35);assert.ok(v.r>0&&v.gain>0);}
});
test('Overlapping horizontal positions on different decks do not leak ventilation',()=>{
 const listener={x:18.6,z:23.6,elevation:0};
 assert.equal(refugeRoom(listener),'bibliotheque');
 const mix=mixRefuge(listener,0);
 assert.ok(mix.sources.some(s=>s.id==='library'));
 assert.ok(mix.sources.every(s=>s.deck===0));
 assert.ok(mix.sources.length<=2);
 const lower={...listener,elevation:-4.6};
 assert.equal(refugeRoom(lower),'canteen');
 assert.ok(mixRefuge(lower,0).sources.every(s=>s.deck===-4.6));
});
test('Wall occlusion attenuates and filters an actual recording source',()=>{
 const p={x:18.2,z:19,elevation:-4.6};
 const clear=mixRefuge(p,0).sources.find(s=>s.id==='canteen');
 const blocked=mixRefuge(p,0,{obstacles:[{height:3}],trace:()=>.5}).sources.find(s=>s.id==='canteen');
 assert.ok(clear&&blocked);
 assert.ok(blocked.level<clear.level*.3);
 assert.equal(blocked.filter,650);
});
test('Court, service rooms and stair surfaces are classified by elevation',()=>{
 assert.equal(refugeRoom({x:3.65,z:33,elevation:-4.6}),'cour');
 assert.equal(refugeSurface({x:3.65,z:33,elevation:-4.6}),'concrete');
 assert.equal(refugeRoom({x:-7.45,z:30.2,elevation:-9.2}),'arsenal');
 assert.equal(refugeSurface({x:-7.45,z:30.2,elevation:-9.2}),'metal');
 assert.equal(refugeSurface({x:6.5,z:22,elevation:-1.8}),'metal');
});
