import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createM11ValleyMist211,m11ValleyMistPlan,m11MistStamp} from '../dist/m11-valley-mist-v211.js';
import {M11_DAM_BOTTOM} from '../dist/m11-gorge-structure.js';
import {ROUTE,START} from '../dist/m11-layout.js';
test('Deux hauteurs de brume et un accès dégagé sur toutes les plateformes',()=>{
 for(const profile of [false,true]){
  const m=m11ValleyMistPlan(profile);
  assert.ok(m.far.length>=15&&m.low.length>=7);
  for(const [x,y,z,w,h] of m.far){
   assert.ok(Math.hypot(x-10,z)>190&&w>130&&h>20);
   assert.ok(ROUTE.every(([a,,b])=>Math.hypot(x-a,z-b)>38));
  }
  for(const [x,y,z,w,h] of m.low){
   assert.ok(y+h/2<Math.min(START.y,0)-12);
   assert.ok(y-h/2<M11_DAM_BOTTOM+1.5);
   assert.ok(w<100&&h<8);
  }
 }
});
test('Contours transparents, deux lots de rendu, ressources libérées',()=>{
 const tex=m11MistStamp(T,64,32); const a=tex.image.data;
 for(let i=0;i<64;i++){assert.ok(a[i*4+3]<4);assert.ok(a[((31*64)+i)*4+3]<4);}
 assert.ok(a[((16*64)+32)*4+3]>100);tex.dispose();
 const s=new T.Group(),m=createM11ValleyMist211(T,s,{low:true});
 assert.equal(s.children.length,2);
 assert.ok(s.children.every(o=>o.isInstancedMesh&&o.material.transparent&&!o.material.depthWrite&&o.material.forceSinglePass));
 m.update(5,{position:new T.Vector3(100,33,-70)});
 assert.equal(m.stats().triangles,50);
 m.dispose();assert.equal(s.children.length,0);
});
