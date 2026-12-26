import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mix,SOURCES} from '../dist/m12-acoustics.js';
import {skipObsoleteRockSamples,createM12HFPhotoKit} from '../dist/m12-hf-surfaces.js';
import * as THREE from '../dist/vendor/three.core.min.js';
const manifest=JSON.parse(readFileSync(new URL('../dist/assets/m12/hf/sources.json',import.meta.url),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
test('N12 reuses exact HF/CC0 sources, no duplicate binaries',()=>{
 assert.equal(manifest.textures.length,6);for(const r of manifest.textures){const file=readFileSync(new URL('../dist/'+r.localPath,import.meta.url));assert.equal(sha(file),r.outputSha256??r.output_sha256);}
 const a=manifest.audio;assert.equal(a.license,'CC0-1.0');assert.equal(sha(readFileSync(new URL('../dist/'+a.localPath,import.meta.url))),a.sha256);
});
test('N12 discarded rock canvases skipped with exact deterministic sample advance',()=>{
 const make=()=>{let seed=212;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);};
 for(const compact of [true,false]){
  const old=make(),future=make(),n=compact?256:512;
  for(let i=0;i<n*n;i++)old();
  assert.equal(skipObsoleteRockSamples(future,compact),n*n);for(let i=0;i<32;i++)assert.equal(old(),future());
 }
 const art=readFileSync(new URL('../dist/m12-art.js',import.meta.url),'utf8');assert.doesNotMatch(art,/rock=surface\('rock'\)/);assert.match(art,/geology\.bind\(mats\.rock\)/);
});
test('shared photo maps on proper material, cache, disposal and fallback',async()=>{
 let disposed=0,loads=0;
 class Loader{async loadAsync(url){loads++;const t=new THREE.Texture();t.addEventListener('dispose',()=>disposed++);return t;}}
 const T={...THREE,TextureLoader:Loader},kit=createM12HFPhotoKit(T,{compact:true});await kit.ready;
 const a=new T.MeshStandardMaterial({color:0x829485,roughness:.92,metalness:0}),b=a.clone(),c=new T.MeshStandardMaterial({color:0x9cad9d,roughness:.67,metalness:.18});
 kit.bind(a,'linen');kit.bind(b,'linen');kit.bind(c,'enamel');kit.bind(a,'linen');
 const floor=new T.MeshStandardMaterial({color:0xa6a7a5,vertexColors:true,bumpMap:new T.Texture()});kit.bind(floor,'floor');assert.equal(floor.vertexColors,false);assert.equal(floor.bumpMap,null);assert.equal(floor.roughness,.88);
 assert.equal(loads,5);assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);assert.equal(a.roughness,.92);assert.equal(a.metalness,0);assert.equal(c.roughness,.67);assert.equal(c.normalMap,null);assert.equal(a.map.colorSpace,T.SRGBColorSpace);assert.equal(a.normalMap.colorSpace,T.NoColorSpace);assert.equal(kit.stats().materials,4);kit.dispose();assert.equal(disposed,5);
 class Failing{async loadAsync(){throw Error('offline');}}
 const k=createM12HFPhotoKit({...T,TextureLoader:Failing},{compact:true});await k.ready;const m=new T.MeshStandardMaterial({color:0x123456});k.bind(m,'linen');assert.equal(m.map,null);assert.equal(m.color.getHex(),0x123456);assert.equal(k.stats().failed,5);k.dispose();
});
test('N12 source selection unchanged except correct energized transformer type',()=>{
 assert.equal(SOURCES.filter(s=>s.kind==='transformer').length,2);
 const gen={x:-75,z:8,elevation:4};assert.ok(!mix(gen).sources.some(s=>s.id==='gen-a'));assert.ok(mix(gen,0,{done:['gen-a']}).sources.some(s=>s.id==='gen-a'));
 const relay={x:87,z:-35,elevation:12};assert.ok(mix(relay).sources.some(s=>s.kind==='transformer'));assert.ok(!mix(relay,0,{done:['relais']}).sources.some(s=>s.id==='relay-air'));
 const opt={x:14.5,z:-46.3,elevation:16};assert.ok(!mix(opt).sources.some(s=>s.id==='resonance-optique'));assert.ok(mix(opt,0,{done:['noyau']}).sources.some(s=>s.id==='resonance-optique'&&s.kind==='transformer'));assert.ok(mix(opt,0,{done:['noyau']}).sources.length<=2);
});

test('N12 only finished inner shelter floors use rubber, not street or worktops',()=>{
 const shell=readFileSync(new URL('../dist/m12-refuge-shell.js',import.meta.url),'utf8');
 assert.match(shell,/p!==ENTRY_CONTROL_ROOM&&id==='finish-floor'&&mats\.civicIndoorFloor/);
});
