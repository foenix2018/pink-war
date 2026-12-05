import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planLocalAtmosphere,localAtmosphereSample,createLocalAtmosphere,createDistantStormTrace} from '../dist/local-atmosphere-fx.js';
const specs=[
 {kind:'steam',at:[0,0,0],count:5},
 {kind:'mist',at:[4,0,0],count:5,range:20},
 {kind:'sparks',at:[0,0,0],count:3}
];
test('fixed profiles clamp particle counts independently of source rate',()=>{
 const plan=planLocalAtmosphere(specs,{low:true});
 assert.equal(plan.reduce((a,s)=>a+s.count,0),10);
 assert.equal(plan.length,2);
 assert.equal(planLocalAtmosphere(specs).reduce((a,s)=>a+s.count,0),13);
 assert.throws(()=>planLocalAtmosphere([{kind:'flash',at:[0,0,0]}]));
});
test('steam/mist stays deterministic and reduced motion disables sparks',()=>{
 for(const s of planLocalAtmosphere(specs))for(let i=0;i<s.count;i++){
  const a=localAtmosphereSample(s,i,15.2),b=localAtmosphereSample(s,i,15.2);
  assert.deepEqual(a,b);assert.ok(Object.values(a).every(Number.isFinite));
  assert.ok(a.opacity>=0&&a.opacity<=s.opacity);
  if(s.kind==='sparks')assert.equal(localAtmosphereSample(s,i,7,{reduced:true}).opacity,0);
  else assert.deepEqual(localAtmosphereSample(s,i,1,{reduced:true}),localAtmosphereSample(s,i,8,{reduced:true}));
 }
});
test('effects cull by distance, honor disable and clear owned sprites',()=>{
 const scene=new T.Scene(),fx=createLocalAtmosphere(T,scene,specs,{low:true});
 fx.update(1,{position:{x:0,y:0,z:0}});assert.ok(fx.stats().visible>0);
 fx.update(2,{position:{x:1000,y:0,z:0}});assert.equal(fx.stats().visible,0);
 fx.update(3,{position:{x:0,y:0,z:0}},{enabled:false});assert.equal(fx.stats().visible,0);
 fx.dispose();assert.equal(scene.children.length,0);
});
test('storm trace is rare, local, casts no light and honors reduced motion',()=>{
 const scene=new T.Scene(),fx=createDistantStormTrace(T,scene,[[0,24,0],[1,22,0],[0,20,0],[2,14,0],[3,12,0]]);
 assert.equal(fx.stats().castsLight,false);
 fx.update(6);assert.equal(fx.stats().visible,false);
 fx.update(10.03);assert.equal(fx.stats().visible,true);
 fx.update(10.03,{reduced:true});assert.equal(fx.stats().visible,false);
 fx.update(15);assert.equal(fx.stats().visible,false);
 fx.dispose();assert.equal(scene.children.length,0);
});
test('a scene can opt into small flames and freeze their pose without dropping its fog',()=>{
 const scene=new T.Scene(),at=[0,0,0];
 const fx=createLocalAtmosphere(T,scene,[{kind:'flame',at,count:3},{kind:'mist',at,count:3},{kind:'sparks',at,count:3}],{low:true});
 const group=scene.children[0];
 fx.update(38.1,{x:2,y:1,z:5},{reduced:false});
 fx.update(38.1,{x:2,y:1,z:5},{reduced:true});
 assert.equal(group.children.filter(o=>o.name==='sparks'&&o.visible).length,0);
 const freeze=group.children.slice(0,6).map(o=>[o.visible,o.position.toArray(),o.material.opacity]);
 fx.update(39.2,{x:2,y:1,z:5},{reduced:true});
 assert.deepEqual(group.children.slice(0,6).map(o=>[o.visible,o.position.toArray(),o.material.opacity]),freeze);
 fx.dispose();
});
