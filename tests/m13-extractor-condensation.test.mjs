import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachExhaust,exhaustPuff} from '../dist/m13-extractor-condensation.js';
test('local condensation is culled on distance, stays off with unpowered exhaust and resets',()=>{
 const root=new T.Group(),camera=new T.PerspectiveCamera(),site={id:'a',point:new T.Vector3(1,1,1),dx:.8,dz:.4};
 const fx=attachExhaust(T,root,[site],{low:true});
 fx.update(1,camera);assert.equal(fx.stats().puffs,0);
 fx.setPowered('a',true);fx.update(1,camera);assert.equal(fx.stats().puffs,3);
 camera.position.x=400;fx.update(1,camera);assert.equal(fx.stats().puffs,0);
 camera.position.x=0;fx.setPowered('a',false);fx.update(1,camera);assert.equal(fx.stats().puffs,0);
 fx.dispose();assert.equal(root.children.length,0);
});
test('reduced motion is static and normal condensation grows away from its vent',()=>{
 assert.deepEqual(exhaustPuff(1,3,1,true,1),exhaustPuff(1,3,100,true,1));
 const start=exhaustPuff(0,6,0,true,0),mid=exhaustPuff(2,6,0,true,0);
 assert.ok(start.rise<mid.rise&&start.spread<mid.spread);
});
