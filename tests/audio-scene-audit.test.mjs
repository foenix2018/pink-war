import test from 'node:test';
import assert from 'node:assert/strict';
import {movingLiftSource,rangeVentMix} from '../dist/environment-machine-mix.js';
import {liftHeightAt,LIFTS} from '../dist/world-layout.js';
import {LEVEL1_MAP} from '../dist/level1-layout.js';
import {rangeVentilationPlan} from '../dist/range-ventilation.js';
import {m02RainMix,M02_RAIN} from '../dist/m02-rain-mix.js';
import {rainLevels} from '../dist/weather-world-audio.js';
import {servoMix} from '../dist/motor-sample-audio.js';
test('the physical Vesper and arena platforms feed their height and speed to the audible motor',()=>{
 assert.ok(LEVEL1_MAP.lifts.length);
 for(const l of [...LIFTS,...LEVEL1_MAP.lifts]){
  const p={x:l.x,z:l.z,elevation:0},at=7-(l.offset||0);
  assert.equal(movingLiftSource([l],1-(l.offset||0),p),null);
  assert.equal(movingLiftSource([l],12-(l.offset||0),p),null);
  const up=movingLiftSource([l],at,p),down=movingLiftSource([l],at+10,p);
  assert.equal(up.y,liftHeightAt(l,at));assert.equal(down.y,liftHeightAt(l,at+10));
  assert.ok(up.speed>.2&&down.speed>.2);
  assert.ok(servoMix(p,up).gain>0);
  assert.equal(movingLiftSource([l],at,{...p,z:p.z+40}),null);
 }
});
test('range ceiling ventilation is audible nearby, changes side with heading, and drops out of coverage',()=>{
 const diffuser=rangeVentilationPlan().diffusers[0];
 const p={x:diffuser.x+2,z:diffuser.z,elevation:0};
 assert.ok(rangeVentMix(p,0).gain>.015);
 assert.ok(rangeVentMix(p,0).pan<-.3);
 assert.ok(rangeVentMix(p,Math.PI).pan>.3);
 assert.deepEqual(rangeVentMix({...p,z:-61},0),{gain:0,pan:0});
});
test('Bas-Niveaux rain has the visible volume and different uncovered/roof mixes',()=>{
 const p={x:M02_RAIN.x1+1,z:0};
 const outside=m02RainMix(p,0),inside=m02RainMix(p,.94);
 assert.ok(rainLevels(inside).outside<rainLevels(outside).outside*.15);
 assert.ok(rainLevels(inside).roof>0);
 assert.equal(m02RainMix({...p,x:M02_RAIN.x2+10}).rain,0);
});
