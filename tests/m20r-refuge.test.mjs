import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE,cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';

const advance=(p,x,z,open)=>{
 for(let i=0;i<600;i++){
  const d=Math.hypot(x-p.x,z-p.z);if(d<.15)break;
  moveRefuge(p,(x-p.x)/d*.07,(z-p.z)/d*.07,open);
 }
};
test('real new deck terminates above a void and rail prevents walking through the edge',()=>{
 const p={x:2,z:5};advance(p,11,5,false);
 assert.ok(p.x<4);assert.equal(cover(10,5),false);
 assert.equal(cover(REFUGE.start.x,REFUGE.start.z),true);
});
test('both stations reached in order; opening collision follows the door before the connected passage',()=>{
 const p={...REFUGE.start},s=createRefuge();
 advance(p,-8.05,4.43,false);assert.ok(s.interact(p));
 advance(p,-3.0,4.43,false);advance(p,-3.0,-11.66,false);assert.ok(s.interact(p));
 advance(p,1.55,-13.80,false);advance(p,1.55,-20,false);assert.ok(p.z>-16.0);
 for(let i=0;i<110;i++)s.tick(.025);
 assert.equal(s.open,true);advance(p,1.55,-21.55,true);
 assert.ok(s.interact(p));assert.equal(s.stage,3);
 assert.equal(createRefuge(3).open,true);
});
