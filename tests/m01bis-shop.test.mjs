import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SHOP_FIXTURES,SHOP_FOOTPRINTS} from '../dist/m01bis-shop-plan.js';
import {attachShopFitout} from '../dist/m01bis-shop-fitout.js';
import {canOccupy,FIELD_SECTORS,moveStation} from '../dist/m01bis-world.js';

test('La réserve et le libre-service ont des collisions calées sur leurs meubles réels',()=>{
 for(const low of [false,true]){
  const model=attachShopFitout(T,new T.Group(),{low});
  model.updateMatrixWorld(true);
  for(const f of SHOP_FIXTURES){
   const b=new T.Box3().setFromObject(model.getObjectByName(f.id));
   assert.ok(Math.max(Math.abs(f.x-b.min.x),Math.abs(f.x-b.max.x))<=f.hx+.002,f.id);
   assert.ok(Math.max(Math.abs(f.z-b.min.z),Math.abs(f.z-b.max.z))<=f.hz+.002,f.id);
   assert.ok(b.min.y<.05&&b.min.y>=0,f.id);
   assert.equal(canOccupy(f.x,f.z,.29,true,true,true,true),false,f.id);
  }
  let meshes=0,triangles=0;
  model.traverse(o=>{if(o.isMesh){meshes++;triangles+=o.geometry.attributes.position.count/3;}});
  assert.ok(meshes<=15,meshes);
  assert.ok(triangles<(low?10000:12500),triangles);
 }
});
test('Les meubles sont traités comme couverts et la sortie par la vitrine reste praticable',()=>{
 for(const footprint of SHOP_FOOTPRINTS)assert.ok(FIELD_SECTORS[12].props.includes(footprint));
 const p={x:28.14,z:-66.06};
 for(const [x,z] of [[28.14,-70.2],[32.76,-70.2],[28.14,-70.2],[28.14,-77.72],[36.80,-80.2]]){
  moveStation(p,x-p.x,z-p.z,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
 }
});
