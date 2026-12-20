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

test('reused fountain pose is exactly the original for both particle densities and motion modes',()=>{
 const scratch={};
 for(const n of [8,12])for(const reduced of [false,true])for(const t of [0,.17,3.8,100.45]){
  for(let site=0;site<4;site++)for(let i=0;i<n;i++){
   const p=reduced?(i+.5)/n:((t*1.20+i/n+site*.133)%1+1)%1;
   const rise=Math.sin(p*Math.PI)*.63;
   const result=fountainDrop(site,i,n,t,reduced,scratch);
   assert.equal(result,scratch);
   assert.deepEqual(result,{toward:p*.72,rise,height:.815+rise-.165*p,size:Math.sin(p*Math.PI)*.048+.025});
  }
 }
});
