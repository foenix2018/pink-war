import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_MACHINES,refugeRoom,refugeSurface,mixRefugeActivity} from '../dist/aegis-refuge-acoustics.js';
import {roomResponse} from '../dist/aegis-refuge-reverb.js';
import {APARTMENT_DOOR,REFUGE_STRUCTURE} from '../dist/aegis-refuge-layout.js';
test('Apartment door and architectural header align',()=>{
 const {x,z,y,width}=APARTMENT_DOOR;
 const header=REFUGE_STRUCTURE.find(part=>part.kind==='wall'&&part.x===x&&part.w===width&&part.y===y+2.65);
 assert.ok(header,'the façade has a lintel above the apartment opening');
 assert.equal(header.z,z);
});
test('Domestic acoustic zones and real surface recordings',()=>{
 assert.equal(refugeRoom({x:-8,z:-8,elevation:0}),'dortoir');
 assert.equal(refugeRoom({x:8,z:-8,elevation:0}),'bain');
 assert.equal(refugeSurface({x:0,z:1,elevation:0}),'carpet');
 assert.equal(refugeSurface({x:15,z:19,elevation:0}),'wood');
 assert.ok(roomResponse('bain')[0]>roomResponse('dortoir')[0]);
 assert.ok(roomResponse('cour')[1]>roomResponse('dortoir')[1]);
});
test('Generator is audible only on its floor, door motor only during motion',()=>{
 const p={x:24,z:6,elevation:0};assert.ok(mixRefugeActivity(p).sources.some(s=>s.kind==='generator'));
 assert.ok(!mixRefugeActivity({...p,elevation:-4.6}).sources.some(s=>s.kind==='generator'));
 const q={x:0,z:11,elevation:0},d={...APARTMENT_DOOR,moving:true};
 assert.ok(mixRefugeActivity(q,0,{doors:[d]}).sources.some(s=>s.kind==='servo'));
 assert.ok(!mixRefugeActivity(q,0,{doors:[{...d,moving:false}]}).sources.some(s=>s.kind==='servo'));
});
