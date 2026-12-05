import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {fountainDrop,attachFountainCirculation} from '../dist/m10-fountain-circulation.js';
test('jets describe short arcs at the basin, reduced motion freezes the droplets',()=>{
 assert.ok(fountainDrop(1,2,8,2,false).rise<=.63);
 const early=fountainDrop(0,0,8,0,true),mid=fountainDrop(0,3,8,0,true),late=fountainDrop(0,7,8,0,true);
 assert.ok(early.rise<mid.rise&&late.rise<mid.rise&&early.toward<late.toward&&late.toward<.72);
 assert.deepEqual(mid,fountainDrop(0,3,8,100,true));
});
test('water has fixed mobile budget and stops rendering at distance',()=>{
 const root=new T.Group(),fx=attachFountainCirculation(T,root,{low:true});
 fx.update(4,{x:2,z:33});assert.equal(root.children[0].children[2].visible,true);assert.equal(fx.stats().drops,32);
 fx.update(4,{x:800,z:800});assert.equal(root.children[0].children[2].visible,false);
 fx.dispose();assert.equal(root.children.length,0);
});
