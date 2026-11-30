import test from 'node:test';
import assert from 'node:assert/strict';
import {armoredGateParts} from '../dist/armored-gate-parts.js';
test('rolling shutter preserves clearance and collision envelope in both profiles',()=>{
 const normal=armoredGateParts(),compact=armoredGateParts({compact:true});
 assert.ok(compact.moving.length<normal.moving.length);
 for(const {fixed,moving} of [normal,compact]){
  for(const a of [...fixed,...moving]){
   assert.ok([a.x,a.y,a.z,a.w,a.h,a.d].every(Number.isFinite));
   assert.ok(Math.min(a.w,a.h,a.d)>0);
  }
  for(const a of fixed)assert.ok(a.y-a.h/2>=4.30-1e-8||Math.abs(a.x)-a.w/2>=4.2-1e-8);
  for(const a of moving){assert.ok(Math.abs(a.x)+a.w/2<=4.2);assert.ok(a.y+a.h/2<=4.30);assert.ok(a.y-a.h/2>=0);}
  assert.ok(moving.every(a=>4.38+.05*(a.y-a.h/2)>=4.30));
 }
});
