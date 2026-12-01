import test from 'node:test';
import assert from 'node:assert/strict';
import {M02_ASSETS,m02Mounts} from '../dist/m02-cc0-assets.js';
test('M02 new facade GLBs are mounted on authored piers with reduced mobile counts',()=>{
 const full=m02Mounts(),low=m02Mounts(true);
 for(const key of ['graffiti','condenser']){
  assert.equal(full[key].length,3);
  assert.equal(low[key].length,1);
  assert.ok(full[key].every(p=>Math.abs(p.x)>10&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite)));
  assert.ok(full[key].length*M02_ASSETS[key].triangles<10000);
 }
 assert.ok(full.condenser.every(p=>p.y>=3.5));
 assert.ok(full.graffiti.every(p=>p.y>=.5&&p.y<1));
 assert.equal(M02_ASSETS.graffiti.id,37798);
 assert.equal(M02_ASSETS.condenser.id,37842);
});
