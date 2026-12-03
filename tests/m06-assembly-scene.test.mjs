import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ASSEMBLY_RAIL,assemblyMotion,assemblyPose,zonePower} from '../dist/m06-assembly.js';
import {buildCollisions} from '../dist/m06-layout.js';

test('arm and rail footprints remain within the real map fixtures',()=>{
 const colliders=buildCollisions(),arms=colliders.filter(o=>o.kind==='robot-arm');
 const rail=colliders.find(o=>o.kind==='conveyor');
 assert.equal(arms.length,8); assert.equal(rail.x,ASSEMBLY_RAIL.x);
 assert.equal(rail.z-rail.hz,ASSEMBLY_RAIL.head);assert.equal(rail.z+rail.hz,ASSEMBLY_RAIL.tail);
});
test('circuits are independent and an all-line shutdown takes precedence',()=>{
 const stops=new Set(['disj-2']);
 assert.deepEqual([45,25,-2].map(z=>zonePower(true,stops,z)),[true,false,true]);
 assert.deepEqual([45,25,-2].map(z=>zonePower(false,stops,z)),[false,false,false]);
});
test('inspection happens only in the working cycle and does not flash in reduced motion',()=>{
 assert.ok(assemblyPose(3.9,0).scan>.4);
 assert.ok(assemblyPose(3.9,0).reach>.95);
 assert.equal(assemblyPose(8.9,0).scan,0);
 assert.deepEqual(assemblyPose(8,0,false),assemblyPose(1,0,false));
 assert.equal(assemblyPose(3.9,0,true,true).scan,0);
 assert.equal(assemblyMotion(12,2,false),12);
 assert.ok(assemblyMotion(51.98,2,true)<-7);
});
