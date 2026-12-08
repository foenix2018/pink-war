import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {bevelBox} from '../dist/geo.js';
import {AEGIS_FINISHES,loadAegisFinishMaps,finishMaterial,finishBoxUV} from '../dist/aegis-material-finishes.js';

test('AEGIS new surface finishes fit the mobile transfer budget and reuse five textures',async()=>{
 const entries=Object.entries(AEGIS_FINISHES);
 assert.equal(entries.length,5);
 let bytes=0;
 for(const [,spec] of entries){
  const b=readFileSync(new URL('../dist/assets/aegis-finishes/'+spec.file,import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');bytes+=b.length;
 }
 assert.ok(bytes<42_000,bytes);
 const requested=[];
 const finishes=await loadAegisFinishMaps(async(file,options)=>{requested.push(file);assert.deepEqual(options,{space:'aegis-finishes',color:true});return new T.Texture();},{low:true});
 const a=finishMaterial(new T.MeshStandardMaterial(),finishes,'walnut'),b=finishMaterial(new T.MeshStandardMaterial(),finishes,'walnut');
 assert.equal(a.map,b.map);assert.equal(a.bumpMap,null);assert.equal(a.normalMap,null);assert.equal(a.metalness,0);
 assert.equal(new Set(requested).size,5);
});
test('brushed steel and porcelain react differently to light, with graceful image failure',async()=>{
 const fallback=new T.Texture();
 const finishes=await loadAegisFinishMaps(async()=>{throw Error('offline');});
 const a=finishMaterial(new T.MeshStandardMaterial({map:fallback}),finishes,'brushed');
 const b=finishMaterial(new T.MeshStandardMaterial(),finishes,'enamel');
 assert.equal(a.map,fallback);assert.equal(b.map,null);assert.ok(a.metalness>.6);assert.equal(b.metalness,0);assert.ok(b.roughness<a.roughness);
});
test('box grain and pores hold metric scale without adding vertices or changing bounds',()=>{
 for(const g of [new T.BoxGeometry(2.4,1.2,.3),bevelBox(2.4,1.2,.3,.04,1)]){
  const n=g.attributes.position.count;g.computeBoundingBox();const before=g.boundingBox.clone();
  finishBoxUV(g,1.2,.6);g.computeBoundingBox();
  assert.ok(g.boundingBox.equals(before));assert.equal(g.attributes.position.count,n);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)assert.ok(Number.isFinite(uv.getX(i))&&Number.isFinite(uv.getY(i)));
  const side=g.groups.find(e=>e.materialIndex===4);
  const idx=Array.from({length:side.count},(_,i)=>g.index?g.index.getX(side.start+i):side.start+i);
  assert.ok(Math.max(...idx.map(i=>uv.getX(i)))-Math.min(...idx.map(i=>uv.getX(i)))>1.8);
 }
});
