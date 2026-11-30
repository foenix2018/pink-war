import test from 'node:test';
import assert from 'node:assert/strict';
import {liftCabinParts} from '../dist/lift-cabin-parts.js';
test('Cabin trim stays in original deck and keeps both approaches open',()=>{
 const parts=liftCabinParts();
 assert.ok(parts.length>20);
 for(const p of parts){
  assert.ok([p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite));
  assert.ok(Math.min(p.w,p.h,p.d)>0);
  assert.ok(Math.abs(p.x)+p.w/2<=4&&Math.abs(p.z)+p.d/2<=4);
  assert.ok(Math.abs(p.x)-p.w/2>=3.35);
  assert.ok(p.y-p.h/2>=0&&p.y+p.h/2<=5.12);
 }
 assert.equal(new Set(parts.map(p=>p.m)).size,4);
});
