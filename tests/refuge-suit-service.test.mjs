import test from 'node:test';
import assert from 'node:assert/strict';
import {createRefugeSuitService,suitServiceAvailability} from '../dist/refuge-suit-service.js';
const target={id:'lylu:2',civil:true,level:2,cell:{loaded:true,tier:2,phase:'ready'},shield:9,capacity:60};

test('service is attached to the deposited current suit, not a future tier or preview',()=>{
 assert.equal(suitServiceAvailability(target),'available');
 assert.equal(suitServiceAvailability({...target,civil:false}),'wearing');
 assert.equal(suitServiceAvailability({...target,level:3}),'cylinder');
 assert.equal(suitServiceAvailability({...target,cell:{...target.cell,phase:'preview'}}),'cylinder');
 assert.equal(suitServiceAvailability({...target,capacity:0}),'no-shield');
 assert.equal(suitServiceAvailability({...target,shield:60}),'full');
});

test('two deliberate actions are necessary and moving the suit aborts safely',()=>{
 let commits=0;const s=createRefugeSuitService({commit:()=>{commits++;return true},duration:1});
 assert.equal(s.run(target),false);
 assert.ok(s.connect(target));for(let i=0;i<30;i++)s.tick(.1,target);
 assert.equal(commits,0);assert.ok(s.run(target));s.tick(.1,{...target,id:'ghju:2'});
 assert.equal(s.snapshot().phase,'idle');assert.equal(commits,0);
 assert.ok(s.connect(target));assert.ok(s.run(target));for(let i=0;i<25;i++)s.tick(.1,target);
 assert.equal(s.snapshot().phase,'done');assert.equal(commits,1);
});

test('failed save leads to a retry rather than consuming the opportunity',()=>{
 let calls=0;const s=createRefugeSuitService({duration:.2,commit:()=>++calls===2});
 s.connect(target);s.run(target);s.tick(.1,target);s.tick(.1,target);
 assert.equal(s.snapshot().phase,'failed');s.connect(target);s.run(target);s.tick(.1,target);s.tick(.1,target);
 assert.equal(s.snapshot().phase,'done');assert.equal(calls,2);
});
