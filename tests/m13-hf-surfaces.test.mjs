import test from 'node:test';
import assert from 'node:assert/strict';
import * as Three from '../dist/vendor/three.module.min.js';
import {createM13PhotoKit,skipObsoleteRockSamples} from '../dist/m13-hf-surfaces.js';
import {SOURCES,mix} from '../dist/m13-acoustics.js';
function mock(fail=''){
 const tracked=[];
 class TextureLoader{async loadAsync(path){if(fail&&path.includes(fail))throw Error('offline');const t=new Three.Texture();t.url=path;t.dead=false;t.dispose=()=>{t.dead=true};tracked.push(t);return t;}}
 return {T:{...Three,TextureLoader},tracked};
}
test('real maps are shared using physical 2m repeat and preserved finishes',async()=>{
 const {T,tracked}=mock(),kit=createM13PhotoKit(T,{compact:false});await kit.ready;
 const pavement=new T.MeshStandardMaterial({color:0x92969a,roughness:1,metalness:.06});
 assert.equal(kit.bindPaving(pavement,81,47),true);assert.deepEqual(pavement.map.repeat.toArray(),[40.5,23.5]);assert.equal(pavement.map.colorSpace,T.SRGBColorSpace);assert.equal(pavement.roughnessMap.colorSpace,T.NoColorSpace);assert.ok(pavement.normalMap.generateMipmaps);
 const a=new T.MeshStandardMaterial({color:0x91a6a8,roughness:.72,metalness:.15}),b=new T.MeshStandardMaterial({color:0x9aaca1,roughness:.72,metalness:.18});
 kit.bindEnamel(a);kit.bindEnamel(b);assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);assert.equal(a.roughness,.72);assert.equal(b.metalness,.18);
 assert.deepEqual(kit.stats(),{loaded:5,failed:0,materials:3,textures:5});kit.dispose();assert.ok(tracked.every(t=>t.dead));
});
test('compact needs only 3 maps, and a failed paving pair retains fallback',async()=>{
 const {T}=mock('paving_rough');const kit=createM13PhotoKit(T,{compact:true});await kit.ready;
 const old=new T.Texture(),p=new T.MeshStandardMaterial({map:old});assert.equal(kit.bindPaving(p,81,47),false);assert.equal(p.map,old);
 const a=new T.MeshStandardMaterial();assert.equal(kit.bindEnamel(a),true);assert.equal(a.normalMap,null);assert.equal(kit.stats().failed,1);kit.dispose();
});
test('seed sequence retained exactly, no obsolete rock canvas allocation',()=>{
 let called=0;assert.equal(skipObsoleteRockSamples(()=>called++,true),262144);assert.equal(called,262144);
 called=0;assert.equal(skipObsoleteRockSamples(()=>called++,false),1048576);assert.equal(called,1048576);
});
test('core ambience has original position and shutdown condition',()=>{
 const s=SOURCES.find(s=>s.id==='core-cooling');assert.equal(s.kind,'transformer');assert.deepEqual([s.x,s.y,s.z,s.r,s.gain],[86,10.1,-53,24,.09]);assert.deepEqual(s.off,['shutdown']);assert.equal(SOURCES.filter(s=>s.kind==='transformer').length,1);
});
