import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {southPierGeometry,southCourseParts,southCopingGeometry} from '../dist/m07-south-masonry.js';
import {m07ExitLane,exitFlagPlan} from '../dist/m07-exit-connection.js';
test('south pier stone profile stays within original collision envelope and has varied material',()=>{
 const g=southPierGeometry(T,7.87,8);g.computeBoundingBox();
 assert.ok(g.boundingBox.min.x>=-1.15 && g.boundingBox.max.x<=1.15);
 assert.ok(g.boundingBox.min.z>=-1.45 && g.boundingBox.max.z<=1.45);
 assert.ok(Math.abs(g.boundingBox.max.y-7.87)<1e-5);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 assert.ok(new Set(g.attributes.color.array).size>30);
});
test('coping does not project beyond the arch ends and old flags stay within the clear lane',()=>{
 const span=6.26,p=southCourseParts(span,7);
 assert.ok(p.length>=10);
 for(const q of p){
  assert.ok(Math.abs(q.u)+q.w/2<span/2);
  assert.ok(southCopingGeometry(T,q,7).attributes.position.count>0);
 }
 for(const tile of exitFlagPlan()){
  const lane=m07ExitLane(tile.z);
  assert.ok(Math.abs(tile.x-lane.x)+tile.w/2<lane.half);
 }
});
