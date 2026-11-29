import test from 'node:test';
import assert from 'node:assert/strict';
import {M02_ASSETS,m02Mounts} from '../dist/m02-cc0-assets.js';
test('M02 facade props have finite coordinates and mobile reduces instance counts',()=>{
 const full=m02Mounts(),mobile=m02Mounts(true);
 for(const key of Object.keys(full)){
  assert.ok(mobile[key].length>0 && mobile[key].length<full[key].length);
  assert.ok(full[key].every(p=>[p.x,p.y,p.z,p.yaw].every(Number.isFinite)));
  assert.ok(full[key].length*M02_ASSETS[key].triangles<=30000);
 }
 assert.equal(full.pipes.length,7);
 assert.equal(full.camera.length,7);
 assert.equal(full.meters.length,5);
 assert.ok(9*M02_ASSETS.crate.triangles<30000);
});
