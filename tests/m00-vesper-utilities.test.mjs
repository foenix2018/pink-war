import test from 'node:test';
import assert from 'node:assert/strict';
import {vesperFrame} from '../dist/m00-vesper-plan.js';
import {vesperUtilityCue} from '../dist/m00-vesper-utilities.js';

test('city-service effects follow the timeline, with no leaks before shutdown or into other scenes',()=>{
 const cue=(i,t,options)=>vesperUtilityCue(i,t,vesperFrame(i,t,options),options);
 for(const i of [0,1,4,5])for(const t of [0,1,4,5.25,7,10])assert.deepEqual(cue(i,t),{steam:0,embers:0,phase:0,quiet:true});
 assert.equal(cue(2,2).steam,0);assert.equal(cue(2,4.78).embers,0);
 assert.ok(cue(2,5.25).steam>.75&&cue(2,5.25).embers>.55);
 assert.ok(cue(3,3.04).embers>.5&&cue(3,3.85).embers===0);
 assert.ok(cue(3,11.50).steam<cue(3,6.20).steam);
});
test('reduced motion uses a static plume and never sparks',()=>{
 const reduced={reduced:true},a=vesperUtilityCue(3,.96,vesperFrame(3,.96,reduced),reduced),b=vesperUtilityCue(3,3.05,vesperFrame(3,3.05,reduced),reduced);
 assert.deepEqual(a,{steam:.53,embers:0,phase:0,quiet:true});assert.deepEqual(a,b);
});
