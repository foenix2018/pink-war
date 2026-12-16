import test from 'node:test';
import assert from 'node:assert/strict';
import {createStationEscape} from '../dist/m01bis-unstuck.js';
const p=(x,z=0)=>({x,z}),flat=()=>true;
test('escape records reachable footing, excludes inaccessible anchors and never reuses prior objective',()=>{
 const e=createStationEscape();
 for(const x of [0,1,2])e.tick(.02,{player:p(x),stage:4,clear:flat,grounded:true,moved:true});
 assert.deepEqual(e.find({player:p(2.2),stage:4,clear:x=>x<1}),p(0));
 assert.equal(e.find({player:p(2.2),stage:5,clear:flat}),null);
});
test('fully wedged movement retries an already walked point, but holding against one wall does not',()=>{
 const e=createStationEscape();
 e.tick(.02,{player:p(0),stage:4,clear:flat,grounded:true,moved:true});
 const step=clear=>e.tick(.1,{player:p(3),stage:4,clear,grounded:true,requested:true,moved:false});
 for(let i=0;i<20;i++)assert.equal(step(x=>x<=3),null);
 const pin=(x,z,r)=>x<.1||r===.29&&Math.hypot(x-3,z)<.06;
 for(let i=0;i<8;i++)assert.equal(step(pin),null);
 assert.deepEqual(step(pin),p(0));
});
