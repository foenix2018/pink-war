import test from 'node:test';
import assert from 'node:assert/strict';
import {canopySurface,createMarketCanopy} from '../dist/m02-market-canopy.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
for(const low of [false,true])test('M02 canopy dimensions and textile topology '+low,()=>{
 const spec={width:3,depth:2,rise:1.4,edge:.18,low};
 const a=canopySurface(spec);
 assert.equal(a.positions.length/3,(a.nx+1)*(a.nz+1));
 assert.equal(a.indices.length,a.nx*a.nz*6);
 assert.ok(a.indices.every(i=>i>=0&&i<a.positions.length/3));
 for(let i=0;i<a.positions.length;i+=3){
  assert.ok(Math.abs(a.positions[i])<=1.50001&&Math.abs(a.positions[i+2])<=1.00001);
  assert.ok(a.positions[i+1]>=.18&&a.positions[i+1]<=1.60);
 }
 const mat=new T.MeshStandardMaterial();
 const canopy=createMarketCanopy(T,{...spec,cloth:mat,metal:mat,groundFrame:true});
 assert.ok(canopy.children.length>5);
 const box=new T.Box3().setFromObject(canopy);
 assert.ok(box.max.y<=1.64&&box.min.y>=-.03);
});
test('M02 low canopy uses fewer triangles',()=>assert.ok(canopySurface({width:3,depth:2,rise:1,edge:.2,low:true}).indices.length<canopySurface({width:3,depth:2,rise:1,edge:.2}).indices.length));
