import test from 'node:test';
import assert from 'node:assert/strict';
import {cascadeEddyPose} from '../dist/m07-cascade-eddies.js';
test('foam remains within local outflow and branches on both sides',()=>{
 for(let i=0;i<16;i++)for(let n=0;n<100;n++){
  const p=cascadeEddyPose(i,16,n*.1,false,17,-66);
  assert.ok(Math.abs(p.x-17)<3.5 && p.z>-65 && p.z<-58 && p.scale>=.32);
 }
 assert.notEqual(cascadeEddyPose(0,8,2,false,17,-66).z,cascadeEddyPose(0,8,3,false,17,-66).z);
});
test('reduced motion gives fixed eddies',()=>{
 assert.deepEqual(cascadeEddyPose(2,8,2,true,17,-66),cascadeEddyPose(2,8,7,true,17,-66));
});
