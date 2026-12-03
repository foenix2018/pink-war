import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as THREE from '../dist/vendor/three.module.min.js';
import {DAWN_PHOTO,attachDawnWeather,dawnPaving} from '../dist/m20-dawn-cradle.js';

test('dawn blends the existing scene light and restores all parameters, with a network-free fallback',async()=>{
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 try{
  for(const loaded of [true,false]){
   let loaderCalls=0;const loadedTex=new THREE.Texture();
   const T={...THREE,TextureLoader:class{async loadAsync(u){loaderCalls++;assert.match(u,/\/dist\/assets\/cc0-m20-env\/vesper-aurore\.webp$/);if(!loaded)throw Error('offline');return loadedTex;}}};
   const scene=new T.Scene();scene.fog=new T.FogExp2(0x354052,.003);
   const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);
   const pos=sun.position.clone(),c=sun.color.clone(),f=scene.fog.color.clone();
   const sky=new T.Mesh(new T.SphereGeometry(3),new T.MeshBasicMaterial());scene.add(sky);
   const textures=[],weather=attachDawnWeather(T,{sky,scene,sun,textures,compact:true});
   const dome=scene.getObjectByName('Aube / transition du ciel');
   assert.equal(dome.geometry,sky.geometry);
   await weather.ready;
   assert.equal(loaderCalls,1);assert.equal(textures.length,loaded?2:1);
   assert.deepEqual(weather.stats(),{photo:loaded,active:false,blend:0,fogDensity:.003});
   weather({active:true,time:2.1});assert.ok(dome.visible&&dome.material.opacity>0&&dome.material.opacity<1);
   weather({active:true,time:9});assert.equal(dome.material.opacity,1);
   assert.ok(scene.fog.density<.003);assert.ok(!sun.position.equals(pos));
   weather({active:false,time:9});assert.equal(dome.visible,false);
   assert.equal(scene.fog.density,.003);
   assert.deepEqual(sun.position.toArray(),pos.toArray());
   assert.deepEqual(sun.color.toArray(),c.toArray());
   assert.deepEqual(scene.fog.color.toArray(),f.toArray());assert.equal(sun.intensity,1.4);
  }
 }finally{globalThis.document=original;}
});
test('photo assets stay local and compressed',()=>{
 const asset=new URL(DAWN_PHOTO,new URL('../dist/m20-dawn-cradle.js',import.meta.url));
 assert.ok(statSync(asset).size<20000);
 assert.equal(readFileSync(asset).toString('ascii',8,12),'WEBP');
});

test('terrace paving stays inside the original walkable floor at a flush height',()=>{
 const tile=dawnPaving({x1:83,x2:127,z1:-152,z2:-108},()=>12);
 assert.ok(tile.count>65&&tile.count<81);
 assert.equal(tile.positions.length,tile.colors.length);
 assert.equal(tile.positions.length/3,tile.uv.length/2);
 assert.ok(tile.positions.every((n,i)=>i%3!==1||Math.abs(n-12.045)<1e-8));
});
test('the hero optical housing is recessed and has distinct body and cooling-flange sections',async()=>{
 const {createDawnOpticModel}=await import('../dist/m20-dawn-cradle.js');
 const m=createDawnOpticModel(THREE,true);
 m.computeBoundingBox();
 assert.ok(m.index.count<2800);
 assert.ok(m.boundingBox.max.x>.32&&m.boundingBox.max.x<.36);
 assert.ok(m.boundingBox.min.y<-.49&&m.boundingBox.max.y>.48);
 const p=m.getAttribute('position');
 let flange=0,aperture=0;
 for(let i=0;i<p.count;i++){
  const r=Math.hypot(p.getX(i),p.getZ(i)),y=p.getY(i);
  if(r>.32&&y<.04)flange++;
  if(y>.48&&r>.22&&r<.24)aperture++;
 }
 assert.ok(flange>48&&aperture>12);
});
test('projection uses one instance batch with a distinct side profile and finer low lod',async()=>{
 const {createM20Epilogue}=await import('../dist/m20-epilogue.js');
 const low=createM20Epilogue(THREE,{low:true}),high=createM20Epilogue(THREE);
 const a=low.root.getObjectByName('Aube / silhouette volumétrique');
 assert.ok(a.isInstancedMesh);
 assert.ok(low.stats().total>410&&low.stats().total<950);
 assert.ok(high.stats().total>low.stats().total&&high.stats().total<1600);
 low.play();low.update(9);
 assert.equal(a.count,low.stats().total);
 assert.equal(low.stats().signals,2);
});
