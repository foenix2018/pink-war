import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {i2OpticState,I2_OPTIC,i2OpticOpacity,i2CurrentControl} from '../dist/i2-optic-feedback.js';
test('the patrol and timed lure have different feedback; real detection takes precedence',()=>{
 const drone={target:{x:1,z:4},lure:7};
 assert.equal(i2OpticState(drone,1),I2_OPTIC.lure);
 assert.equal(i2OpticState(drone,7),I2_OPTIC.patrol);
 assert.equal(i2OpticState({lure:7},1),I2_OPTIC.patrol);
 assert.equal(i2OpticState({...drone,opticCue:'sight'},1),I2_OPTIC.alert);
 assert.equal(i2OpticState({opticCue:'sound'},1),I2_OPTIC.sound);
 assert.equal(i2OpticState({...drone,down:true,opticCue:'sight'},1),I2_OPTIC.off);
});
test('blackout attenuates all optic feedback without changing its state; pulses stay below 2 Hz',()=>{
 for(const mode of Object.values(I2_OPTIC))for(const time of [0,.16,.42,1.3,270.8]){
  assert.ok(mode.rate<2);
  assert.ok(i2OpticOpacity(mode,time,false)>=0);
  assert.ok(i2OpticOpacity(mode,time,true)<=i2OpticOpacity(mode,time,false));
 }
 assert.notEqual(I2_OPTIC.lure.dash.length,0);
 assert.equal(i2OpticOpacity(I2_OPTIC.off,0),0);
});
test('active station follows the objective sequence, not the physical order of markers',()=>{
 const items=['B','L','X','A','P'].map(k=>({k,used:false}));
 assert.equal(i2CurrentControl(items),'A');
 items.find(n=>n.k==='A').used=true;assert.equal(i2CurrentControl(items),'B');
 items[0].used=true;assert.equal(i2CurrentControl(items),'X');
 items[2].used=true;assert.equal(i2CurrentControl(items),null);
});
test('surveillance decisions feed the view: sight, sound and nearby reinforcement remain distinct',()=>{
 const s=file(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 const logic=file(new URL('../dist/i2-surveillance.js',import.meta.url),'utf8');
 assert.match(s,/stepI2Surveillance\(\{drones,p,dt,clock,grid,off:s.off/);
 assert.match(logic,/d.opticCue='sight'/);
 assert.match(logic,/d.opticCue='sound'/);
 assert.match(logic,/off\?5:10/);
 assert.match(s,/d\.lure=clock\+7/);
 assert.equal(i2OpticState({opticCue:'reinforcement'},1),I2_OPTIC.alert);
});
test('the 3D scan and radar consume one shared footprint, not independent cosmetic ray casts',()=>{
 const level=file(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 const world=file(new URL('../dist/i2-world.js',import.meta.url),'utf8');
 assert.match(world,/scanFootprint=new Float32Array\(23\*2\)/);
 assert.match(world,/for\(let j=0;j<23;j\+\+\)\{/);
 assert.match(level,/world\.draw\(p,clock,s\.off,drones,items,ray,trainZ\);radar\(\)/);
 assert.doesNotMatch(level.split('function radar(){')[1].split('function stealth(dt){')[0],/ray\(/);
});
