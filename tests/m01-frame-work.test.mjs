import test from 'node:test';
import assert from 'node:assert/strict';
import { m01CanvasProfile, m01DetailInRange, stepM01Trigger } from '../dist/m01-frame-work.js';

test('idle gameplay makes no aim query and clears button state',()=>{
 let called=0;
 const game={charge:0,trigger(...args){called++;assert.deepEqual(args,[false,.016,null,null]);}};
 stepM01Trigger(game,false,.016,()=>assert.fail('idle raycast'));
 assert.equal(called,1);
});
test('held fire and charged release still resolve the muzzle and trajectory',()=>{
 const ray={origin:{x:1,y:2,z:3},direction:{x:1,y:0,z:0}};
 for(const [held,charge] of [[true,0],[false,.23]]){
  const game={charge,trigger(...args){assert.deepEqual(args,[held,.016,ray.origin,ray.direction]);}};
  stepM01Trigger(game,held,.016,()=>ray);
 }
});
test('only light Mac modes cap Vesper pixels; nearby details remain visible at every height',()=>{
 const economy={economy:true,maxPixels:720000};
 assert.equal(m01CanvasProfile(economy,'auto').maxPixels,360000);
 assert.ok(m01CanvasProfile(economy,'performance').maxPixels<m01CanvasProfile(economy,'auto').maxPixels);
 assert.equal(m01CanvasProfile(economy,'high'),economy);
 const iphone={economy:false,maxPixels:750000};
 assert.equal(m01CanvasProfile(iphone,'auto'),iphone);
 assert.ok(m01DetailInRange({x:4,y:19,z:9},5,8,30));
 assert.equal(m01DetailInRange({x:-89,z:32},6,-70,55),false);
});
