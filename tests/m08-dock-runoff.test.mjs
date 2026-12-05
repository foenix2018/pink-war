import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {QUAI_DRAINS,runoffRipple,attachDockRunoff} from '../dist/m08-dock-runoff.js';
test('four in-world dock drains have widened shallow ripple shapes',()=>{
 assert.equal(QUAI_DRAINS.length,4);
 for(let i=0;i<20;i++)for(let t=0;t<3;t+=.2){
  const p=runoffRipple(i,t,false);assert.ok(p.radius>=.10&&p.radius<.42&&Math.abs(p.lateral)<=.52&&p.scale<1);
 }
 assert.deepEqual(runoffRipple(1,2,true),runoffRipple(1,9,true));
});
test('low profile ripple load only follows the nearby dock sources',()=>{
 const scene=new T.Scene(),fx=attachDockRunoff(T,scene,{low:true});
 fx.update(1,{x:10,z:49});assert.equal(fx.stats().activeRipples,3);
 fx.update(1,{x:800,z:800});assert.equal(fx.stats().activeRipples,0);
});
