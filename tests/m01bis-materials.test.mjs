import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {attachM01bisMaterials,M01BIS_MATERIAL_PROFILES,m01bisSurfaceFamily} from '../dist/m01bis-materials.js';

test('Blender station separates masonry, pavement, paint, metal and interior finishes',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const names=new Set();scene.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])names.add(m.name);});
 const families=new Set([...names].map(m01bisSurfaceFamily).filter(Boolean));
 // The library is shared with chapter 2; its three bespoke floors do not belong in the station.
 assert.deepEqual([...families].sort(),['brick','brushed','ceiling','coated','concrete','paper','polished','redSteel','road','tile','wood']);
 for(const maps of Object.values(M01BIS_MATERIAL_PROFILES).map(x=>x.maps).filter(Boolean))for(const f of maps){
   assert.ok(existsSync(new URL('../dist/assets/cc0/'+f,import.meta.url)),f);
 }
 const requested=[];
 const binding=attachM01bisMaterials(T,scene,{low:true,loader:{loadAsync(url){requested.push(url);return Promise.resolve(new T.Texture());}}});
 await binding.ready;
 assert.equal(binding.stats().bound,9);
 assert.equal(requested.length,25);
 scene.traverse(o=>{if(!o.isMesh)return;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   const f=m01bisSurfaceFamily(m.name);if(!M01BIS_MATERIAL_PROFILES[f]?.maps)return;
   assert.ok(o.geometry.getAttribute("uv")?.count>0,m.name);
   if(f==="brick"){const a=o.geometry.getAttribute("uv");assert.ok(Array.from(a.array).some(v=>Math.abs(v)>4),"UV conservées en mètres");}
   assert.equal(m.map?.colorSpace,T.SRGBColorSpace);
   if(f==='road'){
    assert.equal(m.normalMap,null);assert.equal(m.roughnessMap,null);
    assert.equal(m.map.repeat.x,.12);assert.equal(m.map.repeat.y,.12);
   }else{
    assert.equal(m.normalMap?.colorSpace,T.NoColorSpace);
    assert.equal(m.roughnessMap?.colorSpace,T.NoColorSpace);
   }
   assert.ok(!m.map.flipY&&m.map.repeat.x>0);
  }
 });
});

test('missing files preserve the Blender colors and do not break entry',async()=>{
 const material=new T.MeshStandardMaterial({color:0x9e6d58});material.name='Brique sombre';
 const root=new T.Group();root.add(new T.Mesh(new T.BoxGeometry(),material));
 const binding=attachM01bisMaterials(T,root,{loader:{async loadAsync(){throw Error('resource unavailable');}}});
 await binding.ready;assert.equal(binding.stats().bound,0);assert.equal(material.color.getHex(),0x9e6d58);
});

test('hangar coatings reuse the steel maps without losing the safety yellow',async()=>{
 const root=new T.Group();
 const yellow=new T.MeshStandardMaterial();yellow.name='Jaune sécurité · groupe électrogène';
 const steel=new T.MeshStandardMaterial();steel.name='Acier brossé';
 for(const m of [yellow,steel])root.add(new T.Mesh(new T.BoxGeometry(),m));
 const requested=[];
 const binding=attachM01bisMaterials(T,root,{loader:{async loadAsync(url){requested.push(url);return new T.Texture();}}});
 await binding.ready;
 assert.equal(requested.length,3);
 assert.equal(yellow.map,steel.map);
 assert.equal(yellow.color.getHex(),0xf5c54d);
 assert.equal(steel.color.getHex(),0x989d9a);
});

test('the exact runway substrate binds only to asphalt, at runway scale and roughness',async()=>{
 const root=new T.Group();
 const road=new T.MeshStandardMaterial({name:'Asphalte humide · quartier',normalMap:new T.Texture(),roughnessMap:new T.Texture()});
 const curb=new T.MeshStandardMaterial({name:'Béton gris · trottoir'});
 for(const m of [road,curb])root.add(new T.Mesh(new T.PlaneGeometry(),m));
 const requested=[];
 const binding=attachM01bisMaterials(T,root,{loader:{async loadAsync(url){
  requested.push(url);const t=new T.Texture();t.name=url.split('/').at(-1);return t;
 }}});
 await binding.ready;
 assert.equal(road.map.name,'rlh-worn-asphalt-fine.webp');
 assert.equal(road.normalMap,null);
 assert.equal(road.roughnessMap,null);
 assert.equal(road.roughness,.97);
 assert.equal(road.map.repeat.x,.12);assert.equal(road.map.repeat.y,.12);
 assert.equal(curb.map.name,'l9-concrete_wall_006_diff_512.jpg');
 assert.equal(road.color.getHex(),0xffffff);
 assert.equal(requested.length,4);
 const webp=readFileSync(new URL('../dist/assets/urban/'+road.map.name,import.meta.url));
 assert.equal(webp.toString('ascii',8,12),'WEBP');
 assert.ok(webp.length<512*1024);
});
