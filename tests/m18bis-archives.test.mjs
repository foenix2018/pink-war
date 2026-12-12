import test from 'node:test';
import assert from 'node:assert/strict';
import {ARCHIVES,JANUS,canOccupy,moveArrival} from '../dist/m18bis-layout.js';

test('the portal between JANUS and Archives and the main archive aisle are physically continuous',()=>{
 let p={x:10.05,z:-43.6};
 for(const [x,z] of [[10.05,-50],[9.65,-50],[9.65,-58.45],[10.23,-73.72],[9.65,-58.45],[9.65,-50]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 assert.ok(!canOccupy(4.8,JANUS.zBack));assert.ok(!canOccupy(ARCHIVES.desk.x,ARCHIVES.desk.z));
 assert.ok(ARCHIVES.stacks.every(p=>!canOccupy(p.x,p.z)));
 assert.ok(canOccupy(13.45,-65.35));assert.ok(canOccupy(ARCHIVES.x,ARCHIVES.zBack));assert.ok(!canOccupy(ARCHIVES.x-3,ARCHIVES.zBack));
});
