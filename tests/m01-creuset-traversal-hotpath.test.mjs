import test from 'node:test';
import assert from 'node:assert/strict';
import {creusetHeight,creusetCanWalk,creusetHazardAt} from '../dist/m01-creuset-plan.js';
test('route samples preserve ramp floors, the open ravine, and the foundry hazard',()=>{
 for(const [x,z,y] of [[0,2,13],[0,16,10],[0,28,7],[0,41,3.5],[0,54,0],[23,233,6],[0,233,0],[-23,233,-6],[24,154,1.8],[30,172,3.6],[0,361,2]]){
  assert.ok(creusetCanWalk(x,z,.55),x+','+z);assert.ok(Math.abs(creusetHeight(x,z)-y)<1e-8,x+','+z);
 }
 for(const x of [-12,12,30])assert.equal(creusetCanWalk(x,233,.55),false,'le vide entre les trois ponts');
 assert.equal(creusetHazardAt(-13.5,190),true);assert.equal(creusetHazardAt(0,190),false);
});
