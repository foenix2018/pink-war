import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS} from '../dist/m08-layout.js';
import {JANUS_CITY_FOG,VESPER_MIST_LAYERS,vesperMistAlpha,attachVesperLowMist} from '../dist/m08-vesper-low-mist.js';

test('city fog is fully clear above the first floors with an unbroken 360 degree seam',()=>{
 assert(JANUS_CITY_FOG.clear<38&&JANUS_CITY_FOG.fogBase>0);
 for(const p of VESPER_MIST_LAYERS){
  assert(vesperMistAlpha(.15,.17,p.phase)>vesperMistAlpha(.15,.66,p.phase)*2);
  assert.equal(vesperMistAlpha(.67,1,p.phase),0);
  assert(Math.abs(vesperMistAlpha(0,.27,p.phase)-vesperMistAlpha(1,.27,p.phase))<1e-8);
 }
});

test('both mist sheets sit past the playable footprint and stay beneath the skyline',()=>{
 const root=new T.Group(),mist=attachVesperLowMist(T,root,{low:true});
 const footprint=Math.max(...AREAS.flatMap(a=>[a.x1,a.x2].flatMap(x=>[a.z1,a.z2].map(z=>Math.hypot(x,z)))));
 assert(mist.stats().minRadius>footprint+20);
 assert.equal(mist.stats().layers,2);
 assert.equal(mist.stats().triangles,224);
 for(const mesh of root.children[0].children){
  assert(mesh.material.transparent&&mesh.material.depthTest&&!mesh.material.depthWrite);
  assert(mesh.material.forceSinglePass&&mesh.userData.noWorldShadow);
  const a=mesh.geometry.attributes.position;
  for(let i=0;i<a.count;i++){assert(a.getY(i)<43);assert(Math.hypot(a.getX(i),a.getZ(i))>footprint);}
 }
 mist.dispose();assert.equal(root.children.length,0);
});
