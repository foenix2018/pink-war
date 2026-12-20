import test from 'node:test';
import assert from 'node:assert/strict';
import {vesperLayout,VESPER_LANDMARKS,VESPER_GROUND,createVesperCity} from '../dist/m20-vesper-city.js';
import * as T from '../dist/vendor/three.module.min.js';
function overlaps(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2-0.01&&Math.abs(a.z-b.z)<(a.d+b.d)/2-0.01}
test('Vesper blocks are deterministic, built from street level, and vary their roofs',()=>{
 const full=vesperLayout(),compact=vesperLayout(true);
 assert.deepEqual(full,vesperLayout());assert.ok(full.length>100&&compact.length<full.length);
 assert.ok(new Set(full.map(b=>b.type)).size>=4);
 for(const a of full)assert.ok(Math.abs(a.top-(VESPER_GROUND+a.h))<1e-8);
 for(const [i,a] of full.entries())for(const b of full.slice(i+1))assert.ok(!overlaps(a,b),`${a.i}/${b.i}`);
});
test('Old conservatory, the low station and viaduct are not intersected by housing',()=>{
 for(const a of vesperLayout())for(const b of Object.values(VESPER_LANDMARKS))assert.ok(!overlaps(a,b));
});
test('all city surfaces are batched by material and compact keeps the main architecture',()=>{
 const stubContext={
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},fillRect(){},moveTo(){},lineTo(){},beginPath(){},stroke(){},closePath(){},fill(){},strokeRect(){},fillText(){}
 };
 globalThis.document={createElement:()=>({getContext:()=>stubContext})};
 for(const compact of [false,true]){
  const c=createVesperCity(T,{compact});
  assert.equal(c.stats.batches,7);
  assert.equal(c.stats.streetShadows.draws,1);
  assert.ok(c.stats.streetShadows.casters>20);
  assert.ok(c.stats.panes>1700&&c.stats.balconies>40&&c.stats.chimneys>30);
  assert.ok(c.stats.triangles<180000);
  assert.equal(c.stats.landmarks,3);
  assert.ok(c.root.children.filter(m=>m.isMesh).every(m=>m.geometry.boundingSphere?.radius>1));
  assert.ok(c.stats.scars>180);
  assert.ok(c.stats.breaches>=2);
  assert.equal(c.stats.aftermath.stencils,3);
  c.dispose();
 }
 delete globalThis.document;
});
