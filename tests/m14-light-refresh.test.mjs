import test from 'node:test';
import assert from 'node:assert/strict';
import {makeM14LightRefreshGate} from '../dist/m14-light-refresh.js';

test('skip rankings only at identical position and source count',()=>{
 const gate=makeM14LightRefreshGate();
 assert(gate.shouldSelect(0,1,2,3,200));
 for(let step=1;step<=5;step++)assert(!gate.shouldSelect(step*.2,1,2,3,200));
 assert(gate.shouldSelect(1.2,1,2.01,3,200));
 assert(!gate.shouldSelect(1.3,1,2.01,4,201)); // preserve the normal refresh cadence
 assert(gate.shouldSelect(1.5,1,2.01,4,201));
 assert(gate.shouldSelect(1.7,1,2.01,4,202));
 assert(gate.shouldSelect(0,1,2.01,4,202)); // rewind resets the refresh
 assert.deepEqual(gate.stats(),{checks:10,sorts:5,sources:202});
});
