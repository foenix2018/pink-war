import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync,readFileSync} from 'node:fs';
import * as THREE from '../dist/vendor/three.webgpu.min.js';
import {createVesperInfill,createAegisShell,AEGIS_SKY,refugeSkyVisible} from '../dist/aegis-environment-depth.js';
import {REFUGE_ROOMS} from '../dist/aegis-refuge-layout.js';

test('city mid-ground is a spatial district layer, grouped in six material draws',()=>{
 const scene=new THREE.Scene(),kit=createVesperInfill(THREE,scene,{low:true});
 const s=kit.stats();
 assert.equal(s.buildings,8);assert.ok(s.pieces>480&&s.pieces<850);
 assert.equal(s.batches,6);assert.equal(scene.children.length,1);
 for(const o of kit.root.children){
  o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
  assert.ok(b.max.z<-49&&b.min.y>=-15.31);
 }
 kit.dispose();assert.equal(scene.children.length,0);
});
test('public shell and lower level dressings add no collider, low uses two texture maps',async()=>{
 for(const low of [true,false]){
  const T={...THREE,TextureLoader:class{async loadAsync(u){assert.match(u,/cc0-aegis-env\/panneaux-/);return new THREE.Texture();}}};
  const materials=new Map(['Cadres anthracite','Béton sombre','Acier patiné'].map(n=>[n,new T.MeshStandardMaterial()]));
  const kit=await createAegisShell(T,materials,{low});
  const s=kit.stats();
  assert.equal(s.annexBays,24);assert.equal(s.roofReturns,8);
  assert.ok(s.ceilingBays>=30);assert.equal(s.courtyardDrains,14);assert.ok(s.ducts>=6);
  assert.ok(s.batches<13);assert.equal(s.scanMaps,low?2:3);
  assert.equal(kit.colliders,undefined);
  for(const o of kit.upper.children){
   o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
   assert.ok(b.min.y>3.04&&b.max.y<5&&b.min.z>11.30&&b.max.z<12.73);
  }
  kit.dispose();
 }
});
test('main and parallax window views share the same local sky',()=>{
 const asset=new URL(AEGIS_SKY,new URL('../dist/aegis-environment-depth.js',import.meta.url));
 assert.ok(statSync(asset).size<16000);
 assert.equal(readFileSync(asset).toString('ascii',8,12),'WEBP');
 const city=readFileSync(new URL('../dist/hideout-city.js',import.meta.url),'utf8');
 const plan=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(city,/scene\.background=skyline;exteriorSky=skyline/);
 assert.match(plan,/refugeSkyVisible\(game\?\.player,view\)/);
 assert.ok(refugeSkyVisible({x:2,z:33,elevation:-4.6},'visit'));
 assert.ok(refugeSkyVisible({x:13,z:16,elevation:0},'visit'));
 assert.equal(refugeSkyVisible({x:8.5,z:-6.4,elevation:0},'visit'),false);
 assert.equal(refugeSkyVisible({x:-19,z:33,elevation:-4.6},'visit'),false);
});
