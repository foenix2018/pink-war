import test from 'node:test';
import assert from 'node:assert/strict';
import {PINK} from '../dist/m20r-pink-plan.js';
import {ARCHIVE as A} from '../dist/m20r-archive-plan.js';
import {cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';
const walk=(p,s,x,z)=>moveRefuge(p,x-p.x,z-p.z,s.open,s.galleryOpen,s.relayOpen,s.pinkOpen,s.archiveOpen);
test('The previous save crosses a continuous physical threshold into the new archive aisle',()=>{
 const s=createRefuge(13),p={x:PINK.checkpoint.x,z:PINK.checkpoint.z};
 walk(p,s,p.x,A.read.z);assert.ok(Math.abs(p.z-A.read.z)<1e-8);
 walk(p,s,5.25,p.z);assert.ok(s.near(p));
 walk(p,s,8.52,p.z);assert.ok(p.x<5.77,'desk blocks its visible footprint');
 for(let z=-164.1;z>-206;z-=.3)assert.ok(cover(1.55,z));
});
test('Side room is reachable from the aisle and cannot skip the required memory read',()=>{
 const s=createRefuge(13),p={x:1.55,z:-197.5};
 walk(p,s,11.76,-197.5);walk(p,s,11.76,-199.51);
 assert.ok(s.optional(p));assert.equal(s.interact(p),false);assert.equal(s.stage,13);
 walk(p,s,p.x,-204.1);assert.ok(p.z>-203);
});
test('Read then copy, real opening clearance, checkpoint and resumed archival state',()=>{
 const s=createRefuge(13),p={x:5.25,z:A.copy.z};
 assert.equal(s.interact(p),false);
 p.z=A.read.z;assert.ok(s.interact(p));assert.equal(s.stage,14);
 p.z=A.copy.z;assert.ok(s.interact(p));assert.equal(s.stage,15);
 p.x=A.gate.x;p.z=-205;
 walk(p,s,p.x,A.finish.z);assert.ok(p.z>-207);
 s.tick(1.96);assert.equal(s.archiveOpen,false);
 s.tick(.22);assert.ok(s.archiveOpen);walk(p,s,p.x,A.finish.z);
 assert.ok(s.interact(p));assert.equal(s.stage,16);
 const resumed=createRefuge(16);assert.ok(resumed.archiveOpen&&resumed.pinkOpen);assert.equal(resumed.stage,16);
});
