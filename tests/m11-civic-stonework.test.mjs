import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILDINGS,M11_STAIR_ANNEX} from '../dist/m11-layout.js';
import {planM11CivicStonework,attachM11CivicStonework} from '../dist/m11-civic-stonework.js';
test('two stone cornices are independent of stairs, roofs, and the original glass bays',()=>{
 const p=planM11CivicStonework(BUILDINGS);
 assert.deepEqual(p.map(x=>x.building.slice(0,2)),[[-54,20],[-52,8]]);
 assert.ok(p.every(r=>r.building!==M11_STAIR_ANNEX));
 for(const [i,r] of p.entries())for(const t of r.final){
  assert.ok(t.base>(i===0?2.16:5.27));
  assert.ok(t.upper<r.building.at(-1)-.52);
  assert.ok(t.r<.43);
 }
});
test('stone relief emits no new collider, finite polygons, and fits the existing material batches',()=>{
 let faces=0;
 const a=attachM11CivicStonework({sector(){},quad(a,b,c,d,mat){
  assert.ok(['concrete','edge','brick','wetRock'].includes(mat));
  assert.ok([...a,...b,...c,...d].every(Number.isFinite));
  faces++;
 }},BUILDINGS);
 assert.deepEqual(a,{facades:2,faces:75});assert.equal(a.faces,faces);
});
