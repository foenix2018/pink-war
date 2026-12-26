import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {createM16PhotoKit} from '../dist/m16-hf-materials.js';
import {SOURCES,mix,AUDIO_FILES} from '../dist/m16-acoustics.js';
function loader(fail=false){
 class Loader {async loadAsync(url){if(fail)throw Error('offline');const t=new T.Texture();t.userData.url=url;return t;}}
 return {...T,TextureLoader:Loader};
}
test('compact uses five shared scanned maps, calibrated color and original shutter metalness',async()=>{
 const kit=createM16PhotoKit(loader(),{compact:true});
 const shutter=new T.MeshStandardMaterial({color:0xb4abb5,metalness:.2,roughness:.77});
 const other=shutter.clone();const floor=new T.MeshStandardMaterial({color:0xadbcc7});
 kit.bind(shutter,'shutter');kit.bind(other,'shutter');kit.bind(floor,'rubber');await kit.ready;
 assert.equal(kit.stats().loaded,5);assert.equal(kit.stats().failed,0);
 assert.equal(shutter.map,other.map);assert.equal(shutter.normalMap,null);assert.equal(shutter.map.colorSpace,T.SRGBColorSpace);
 assert.equal(shutter.map.anisotropy,2);assert.equal(shutter.map.generateMipmaps,true);assert.equal(shutter.metalness,.2);assert.equal(shutter.roughness,.77);
 assert.equal(floor.metalness,.014);assert.deepEqual(floor.map.repeat.toArray(),[4.065,1.69]);kit.dispose();
});
test('high uses normal maps with linear color and atomic fallback',async()=>{
 const kit=createM16PhotoKit(loader(),{compact:false}),mat=new T.MeshStandardMaterial();
 kit.bind(mat,'plaster');await kit.ready;assert.equal(kit.stats().loaded,9);assert.equal(mat.normalMap.colorSpace,T.NoColorSpace);assert.equal(mat.roughnessMap.colorSpace,T.NoColorSpace);kit.dispose();
 const bad=createM16PhotoKit(loader(true),{compact:true});let fallback=0;bad.bind(mat,'plaster',()=>fallback++);await bad.ready;assert.equal(fallback,1);bad.dispose();
});
test('maintenance recording respects the existing activation and two-voice cap',()=>{
 const s=SOURCES.find(v=>v.id==='maintenance-extraction');assert.equal(s.kind,'extractor');assert.deepEqual(s.on,['maintenance']);
 assert.equal(s.gain,.065);assert.equal(s.r,21);assert.match(AUDIO_FILES.extractor,/extractor-greatsoundstube.mp3/);
 const player={x:30,z:0,elevation:12.95};
 assert.equal(mix(player,0,{done:[]}).sources.some(x=>x.id===s.id),false);
 const active=mix(player,0,{done:['maintenance']}).sources;assert.ok(active.length<=2);assert.ok(active.some(x=>x.id===s.id));
});
