import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCreusetWavePads} from '../dist/m01-creuset-wave-pads.js';
import {CREUSET_STATIONS,creusetCanWalk} from '../dist/m01-creuset-director-world.js';
test('each wave stays on its own deck, and only static clearance is shared between waves',()=>{
 let probes=0;
 const select=createCreusetWavePads({stations:CREUSET_STATIONS,canWalk(...args){probes++;return creusetCanWalk(...args)}});
 const heights=[-6,0,5.2];
 for(let i=0;i<3;i++){
  const p={x:999,z:999,elevation:0},first=select(5,i*2,p,[]);
  assert.equal(first.length,3); assert.ok(first.every(a=>Math.abs(a.y-heights[i])<1.5));
  const excluded=first[0],now={...excluded,elevation:excluded.y};
  assert.deepEqual(select(5,i*2+1,now,[]),first.slice(1));
  assert.deepEqual(select(5,i*2+1,p,first.map(a=>({...a,elevation:a.y}))),[]);
 }
 assert.equal(probes,9);
});
