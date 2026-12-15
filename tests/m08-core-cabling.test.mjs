import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {planCoreCables,renderCoreCables} from '../dist/m08-core-cabling.js';

test('cables connect without encroaching on the player route or the open roof slots',()=>{
 const {lower,upper}=planCoreCables(),core=buildCollisions().find(o=>o.kind==='core');
 const roof=janusRoofBands(AREAS.find(a=>a.id==='centre'));
 for(const c of [...lower,...upper]){
  const curve=new T.CatmullRomCurve3(c.points.map(p=>new T.Vector3(...p)));
  for(const p of curve.getPoints(90)){
   assert.ok(p.y-c.radius>.25);
   if(Math.abs(p.x)+c.radius>core.hx||Math.abs(p.z)+c.radius>core.hz){
    assert.ok(p.y-c.radius>14);
    assert.ok(roof.some(b=>core.z+p.z-c.radius>b.from&&core.z+p.z+c.radius<b.to));
   }
  }
  assert.ok(c.key==='lower'?c.points.at(-1)[1]<.55:c.points.at(-1)[1]>15.4);
 }
});
test('all twenty visible runs and their collars use only three geometry batches',()=>{
 for(const low of [false,true]){
  const objects=[];
  const M={coreCableBraid:new T.MeshStandardMaterial(),coreCableFlex:new T.MeshStandardMaterial(),coreHDTrim:new T.MeshStandardMaterial()};
  const stats=renderCoreCables({T,M,core:{x:20,z:0},low,piece(){},add:o=>objects.push(o)});
  assert.deepEqual([stats.lower,stats.upper,stats.carriers,stats.batches],[12,8,4,3]);
  assert.ok(stats.triangles<(low?4500:9600));
  assert.ok(objects.every(o=>o.geometry.boundingSphere&&o.userData.noWorldShadow));
  objects.forEach(o=>o.geometry.dispose());
 }
});
