import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {attachRangeVentilation,rangeVentilationPlan} from '../dist/range-ventilation.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
const materials=()=>Object.fromEntries(['trim','metal','cyan','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
test('ventilation is laterally mounted, above the 5 booth sightlines and away from the floor',()=>{
 const p=rangeVentilationPlan();
 assert.deepEqual(p.x,[-10.7,10.7]);assert.equal(p.diffusers.length,4);
 assert.ok(p.diffusers.every(({x,y})=>Math.abs(x)>10&&y>4));
 const range=createShootingRangeArt(T,new T.Scene(),{low:true});
 assert.equal(range.obstacles.length,87);
 assert.equal(range.root.children.filter(o=>o.userData.laneNumber).length,5);
 assert.equal(range.stats().ventilation.motes,0);
 range.dispose();
});
test('four rotors share one batch; optional motes stay above 3.6 m well outside central sightlines',()=>{
 for(const low of [true,false]){
  const root=new T.Group(),M=materials(),a=attachRangeVentilation(T,root,M,{low});
  const fan=root.getObjectByName('Stand / hélices de ventilation'),dust=root.getObjectByName('Stand / poussières de ventilation latérale');
  assert.equal(fan.count,4);
  assert.equal(dust?.count??0,low?0:18);
  const x=new T.Matrix4(),y=new T.Matrix4();fan.getMatrixAt(1,x);
  a.update(2);fan.getMatrixAt(1,y);assert.notDeepEqual(x.elements,y.elements);
  if(dust)for(let i=0;i<dust.count;i++){
   dust.getMatrixAt(i,y);const e=y.elements;
   assert.ok(Math.abs(e[12])>9.75&&e[13]>3.62&&e[13]<4.0);
  }
  assert.equal(root.children.length,a.stats.batches);assert.ok(a.stats.triangles<1250);
  assert.ok(root.children.every(o=>o.isMesh&&o.userData.noWorldShadow));
  a.dispose();assert.equal(root.children.length,0);
 }
});
