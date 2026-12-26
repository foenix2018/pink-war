import test from 'node:test';
import assert from 'node:assert/strict';
import * as Three from '../dist/vendor/three.module.min.js';
import {createM14PhotoKit,skipObsoleteRockSamples} from '../dist/m14-hf-surfaces.js';
import {SOURCES} from '../dist/m14-acoustics.js';
function mock(fail=''){
 const tracked=[];class TextureLoader{async loadAsync(path){if(fail&&path.includes(fail))throw Error('offline');const t=new Three.Texture();t.url=path;t.dead=false;t.dispose=()=>{t.dead=true};tracked.push(t);return t;}}
 return {T:{...Three,TextureLoader},tracked};
}
test('real seat leather retains pigment and matte finish; metal is shared across equipment',async()=>{
 const {T,tracked}=mock(),kit=createM14PhotoKit(T,{compact:false});await kit.ready;
 const chair=new T.MeshStandardMaterial({color:0x536e71,roughness:.89,emissive:0x3c5457,emissiveIntensity:.42});
 const before=chair.color.clone();assert.equal(kit.bind(chair,'seat'),true);
 assert.equal(chair.map,chair.emissiveMap);assert.equal(chair.map.colorSpace,T.SRGBColorSpace);assert.equal(chair.roughnessMap.colorSpace,T.NoColorSpace);assert.equal(chair.normalMap.colorSpace,T.NoColorSpace);assert.equal(chair.roughness,.89);
 assert.ok(chair.color.r>before.r);assert.ok(chair.normalMap.generateMipmaps);
 const a=new T.MeshStandardMaterial({color:0x91a6a8,roughness:.72,metalness:.15}),b=new T.MeshStandardMaterial({color:0x9aaca1,roughness:.72,metalness:.18});
 kit.bind(a,'metal');kit.bind(b,'metal');assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);assert.equal(a.roughness,.72);assert.equal(b.metalness,.18);
 assert.deepEqual(kit.stats(),{loaded:5,failed:0,materials:3,textures:5});kit.dispose();assert.ok(tracked.every(t=>t.dead));
});
test('compact omits normals and offline seat preserves original',async()=>{
 const {T}=mock('seat_diff');const kit=createM14PhotoKit(T,{compact:true});await kit.ready;
 const old=new T.Texture(),p=new T.MeshStandardMaterial({map:old});assert.equal(kit.bind(p,'seat'),false);assert.equal(p.map,old);
 const a=new T.MeshStandardMaterial();assert.equal(kit.bind(a,'metal'),true);assert.equal(a.normalMap,null);assert.equal(kit.stats().failed,1);kit.dispose();
});
test('seed sequence retained exactly, no obsolete rock canvas allocation',()=>{
 let called=0;assert.equal(skipObsoleteRockSamples(()=>called++,true),262144);assert.equal(called,262144);
 called=0;assert.equal(skipObsoleteRockSamples(()=>called++,false),1048576);assert.equal(called,1048576);
});
test('archive and convergence ambience retain original position and shutdown condition',()=>{
 const s=SOURCES.find(s=>s.id==='convergence-cooling'),a=SOURCES.find(s=>s.id==='archive-air');
 assert.equal(s.kind,'transformer');assert.deepEqual([s.x,s.y,s.z,s.r,s.gain],[105,70,-134,26,.095]);assert.deepEqual(s.off,['disrupt']);
 assert.equal(a.kind,'server');assert.deepEqual([a.x,a.y,a.z,a.r,a.gain],[-30,34.5,-61,22,.08]);
});
