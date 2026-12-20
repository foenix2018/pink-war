import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {vesperLayout,VESPER_GROUND} from '../dist/m20-vesper-city.js';
import {createVesperAftermath,vesperMistHeights} from '../dist/m20-vesper-aftermath.js';
test('the mist stays below the roofs, with strict layer ordering and a compact mode',()=>{
 for(const compact of [false,true]){
  const ys=vesperMistHeights(compact);
  assert(ys[0]>=VESPER_GROUND&&ys.at(-1)<-12);
  assert(ys.every((v,i)=>!i||v>ys[i-1]));
 }
 assert(vesperMistHeights(true).length<vesperMistHeights().length);
});
test('ORDRE scars share decal batches and never affect rooftop choreography',()=>{
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},fillRect(){},moveTo(){},lineTo(){},beginPath(){},stroke(){},closePath(){},fill(){},strokeRect(){},fillText(){}};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 for(const compact of [false,true]){
  const scene=createVesperAftermath(T,{blocks:vesperLayout(compact),compact});
  assert.equal(scene.stats.stencils,3);
  assert.ok(scene.stats.stains>=8);
  assert.equal(scene.stats.barriers,6);
  assert.ok(scene.stats.ruins>=32);
  assert.equal(scene.root.children.filter(x=>x.name.startsWith('ORDRE / marquages')).length,1);
  assert.equal(scene.root.children.filter(x=>x.name.startsWith('Maçonnerie /')).length,1);
  scene.update(45,false);assert.equal(scene.root.visible,false);
  scene.update(8,true);assert.equal(scene.root.visible,true);
  scene.dispose();
 }
 delete globalThis.document;
});
