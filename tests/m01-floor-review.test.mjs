import test from 'node:test';
import assert from 'node:assert/strict';
import {M01_FLOORS,M01_PATHS,m01GroundSound} from '../dist/m01-floor-spec.js';
import {ROOMS} from '../dist/m01-extension-layout.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('Vesper floor and footstep profiles cover every actual Caserne and Archives room',()=>{
 assert.equal(Object.keys(M01_FLOORS).length,ROOMS.length);
 for(const r of ROOMS){const p={x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,elevation:0};assert.equal(m01GroundSound(p),M01_FLOORS[r.id].sound,r.id);}
 for(const box of M01_PATHS){const p={x:(box.x1+box.x2)/2,z:(box.z1+box.z2)/2,elevation:0};assert.equal(m01GroundSound(p),box.sound,box.id);}
 assert.equal(m01GroundSound({x:27,z:-86,elevation:0}),'gravel');
 assert.equal(m01GroundSound({x:27,z:-80,elevation:0}),'concrete');
 assert.equal(m01GroundSound({x:27,z:-80,elevation:.5}),null);
});
test('actual supports keep priority over the floor underneath and other modes keep their fallback',()=>{
 const player={x:-90,z:48,elevation:0};
 assert.equal(walkingSurface({player},{ground:m01GroundSound}),'concrete');
 assert.equal(walkingSurface({player}),'tarmac');
 const supported={player:{...player,elevation:.8},obstacles:[{x:player.x,z:player.z,hx:1,hz:1,y:.1,height:.7,surface:'wood'}]};
 assert.equal(walkingSurface(supported,{ground:m01GroundSound}),'wood');
 assert.equal(walkingSurface({player:{x:0,z:78,elevation:0},campaign:{id:'breche-violette-01'}},{ground:m01GroundSound}),'tarmac');
});
