import test from 'node:test';
import assert from 'node:assert/strict';
import {creusetHeight,creusetCanWalk,creusetHazardAt} from '../dist/m01-creuset-director-world.js';
const at=(u,v)=>[(420-v)*350/1505,(u-15)*350/1505];
test('route samples preserve ramp floors, the open ravine, and the foundry hazard',()=>{
 for(const [u,v,y] of [[927,280,6],[927,422,0],[927,530,-6],[835,422,0],[835,254,6*22/38],[1021,507,-6*20/38]]){
  assert.ok(creusetCanWalk(...at(u,v),.55));
  assert.ok(Math.abs(creusetHeight(...at(u,v))-y)<1e-8);
 }
 for(const v of [337,480,593])assert.equal(creusetCanWalk(...at(927,v),.55),false);
 assert.equal(creusetHazardAt(...at(598,590)),true);
 assert.equal(creusetHazardAt(...at(625,434)),false);
});
