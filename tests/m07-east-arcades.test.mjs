import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {eastPierProfile,buildEastPier,eastCoping,detailEastWedge} from '../dist/m07-east-arcades.js';
import {finishM07StoneGeometry} from '../dist/m07-aqueduct-finish.js';
test('four local pilasters retain original top and fit within original collision footprint',()=>{
 for(const feet of [[5.2,2.1], [6.8,3.8], [7,4.2], [6.1,3.2]]){
  const p=eastPierProfile(...feet);assert.equal(p[0][0],0);assert.equal(p.at(-1)[0],feet[0]);
  assert.ok(p.every(([h,x,z],i)=>h>=0&&x<1.15&&z<1.45&&(!i||h>p[i-1][0])));
  const g=buildEastPier(T,...feet,13);
  assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  assert.equal(g.attributes.position.count/3,168);
 }
});
test('five visible slabs per span, inside existing top and side collision envelope',()=>{
 const span=8, geo=eastCoping(T,span,41);assert.equal(geo.length,5);
 for(const {u,g} of geo){g.computeBoundingBox();const {min,max}=g.boundingBox;
  assert.ok(u+min.x>=-span/2&&u+max.x<=span/2);
  assert.ok(max.y+1.052<1.3&&max.z<1.55);
 }
 assert.equal(geo.reduce((a,{g})=>a+g.attributes.position.count/3,0),280);
});
test('voussoir relief is only across the depth; intra-span opening unchanged',()=>{
 const g=new T.BoxGeometry(1,1,1);
 finishM07StoneGeometry(T,g);
 const xyz=g.attributes.position.array.slice();
 detailEastWedge(g,5,11,false,3);
 for(let i=0;i<xyz.length;i+=3){assert.equal(g.attributes.position.array[i],xyz[i]);assert.equal(g.attributes.position.array[i+1],xyz[i+1]);assert.ok(Math.abs(g.attributes.position.array[i+2])<=.602);}
});
test('the mill threshold supplies Three materials rather than a mesh data object',async()=>{
 const {buildM07MillSeuil}=await import('../dist/m07-mill-seuil.js?v=2');
 const scene=new T.Scene(),threshold=buildM07MillSeuil(T,scene,()=>1,Promise.resolve(null),{low:true});
 for(const mesh of threshold.meshes){
  assert.ok(mesh.material.isMeshStandardMaterial);
  assert.equal(typeof mesh.material.customProgramCacheKey,'function');
  assert.ok(mesh.geometry.index.count>0);
 }
 const [soil,stone]=threshold.meshes;
 assert.equal(soil.geometry.attributes.color.itemSize,4);
 assert.equal(soil.material.transparent,true);
 assert.equal(stone.geometry.attributes.color.itemSize,3);
 assert.equal(stone.material.transparent,false);
});
