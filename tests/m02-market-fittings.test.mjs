import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {extensionObstacles} from '../dist/m02-extension-layout.js';
import {createMarketFitting} from '../dist/m02-market-fittings.js';

const M=Object.fromEntries(['plate','steel','dark','filterPaint','woodDark','wood','paper'].map(n=>[n,new T.MeshStandardMaterial()]));
for(const [kind,x,z,w,d,h] of [['kitchen',6,95.6,5.2,1.6,1],['school',-27.4,82.6,1.6,2.8,.8]]){
 test('N02 '+kind+' is appreciably detailed with a bounded mesh at the authored location',()=>{
  const existing=extensionObstacles().find(o=>o.kind===kind);
  assert.deepEqual([existing.x,existing.z,existing.hx*2,existing.hz*2,existing.height],[x,z,w,d,h]);
  for(const low of [false,true]){
   const root=createMarketFitting(T,kind,{w,d,h,low,M}),b=new T.Box3().setFromObject(root);
   assert.ok(Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<=w/2+.025,JSON.stringify(b));
   assert.ok(Math.max(Math.abs(b.min.z),Math.abs(b.max.z))<=d/2+.025,JSON.stringify(b));
   assert.ok(b.min.y>=-.002&&b.min.y<.016&&b.max.y>h&&b.max.y<h+.43,JSON.stringify(b));
   const tris=root.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
   assert.ok(root.children.length<=5&&root.children.length>=3,root.children.length);
   assert.ok(tris>=700&&tris<=4600,tris);
   assert.ok(!root.children.some(c=>c.isLight));
  }
 });
}
