import test from 'node:test';
import assert from 'node:assert/strict';
import * as Three from '../dist/vendor/three.module.min.js';
import {createM15PhotoKit,m15FurnitureFinish} from '../dist/m15-hf-materials.js';
import {M15_SOUND_SOURCES,M15_AUDIO_FILES,m15Mix} from '../dist/m15-soundscape.js';
function mock(fail=''){
 const tracked=[];class TextureLoader{async loadAsync(path){if(fail&&path.includes(fail))throw Error('offline');const t=new Three.Texture();t.url=path;t.dead=false;t.dispose=()=>{t.dead=true};tracked.push(t);return t;}}
 return {T:{...Three,TextureLoader},tracked};
}
test('real workshop and linen maps preserve authored pigments; metal shared',async()=>{
 const {T,tracked}=mock(),kit=createM15PhotoKit(T,{compact:false});await kit.ready;
 const a=new T.MeshStandardMaterial({color:0x91a6a8,roughness:.72,metalness:.15}),b=new T.MeshStandardMaterial({color:0x9aaca1,roughness:.72,metalness:.18});
 assert.ok(kit.bind(a,'workshop'));assert.ok(kit.bind(b,'workshop'));assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);assert.equal(a.roughness,.72);assert.equal(b.metalness,.18);
 assert.ok(a.normalMap.generateMipmaps);assert.equal(a.map.colorSpace,T.SRGBColorSpace);assert.equal(a.roughnessMap.colorSpace,T.NoColorSpace);
 const bed=new T.MeshStandardMaterial({color:0xe4ddbb,roughness:.86,emissive:0x998e6d,emissiveIntensity:.24});kit.bind(bed,'linen');
 assert.ok(bed.map.url.includes('linen'));assert.equal(bed.roughness,.86);assert.equal(bed.emissiveMap,bed.map);
 assert.deepEqual(kit.stats(),{loaded:7,failed:0,materials:3,textures:7});kit.dispose();assert.ok(tracked.every(t=>t.dead));
});
test('compact omits normals; failed set preserves old materials',async()=>{
 const {T}=mock('workshop_diff');const kit=createM15PhotoKit(T,{compact:true});await kit.ready;
 const old=new T.Texture(),p=new T.MeshStandardMaterial({map:old});assert.equal(kit.bind(p,'workshop'),false);assert.equal(p.map,old);
 const a=new T.MeshStandardMaterial();assert.equal(kit.bind(a,'paint'),true);assert.equal(a.normalMap,null);assert.equal(kit.stats().failed,1);kit.dispose();
});
test('only documented furniture roles; archive pages and pod narratives not touched',()=>{
 assert.equal(m15FurnitureFinish('destruct-suite-0-furn-0','steel'),'workshop');
 assert.equal(m15FurnitureFinish('lab-suite-0-furn-0','steel'),'paint');
 assert.equal(m15FurnitureFinish('pods-suite-1-furn-0','paper'),'linen');
 assert.equal(m15FurnitureFinish('pods-suite-0-furn-1','paper'),'linen');
 for(const id of ['archives-suite-0-furn-0','pods-suite-0-furn-0','pods-suite-1-furn-1'])assert.equal(m15FurnitureFinish(id,'paper'),null);
 for(const role of ['screen','pane','tan','dark'])assert.equal(m15FurnitureFinish('destruct-suite-0-furn-0',role),null);
});
test('real loop source positions, purge and narrative cue bank unchanged',()=>{
 const s=M15_SOUND_SOURCES.find(s=>s.id==='reactor');assert.equal(s.kind,'transformer');assert.deepEqual([s.y,s.r,s.gain],[31,30,.115]);
 const p={x:s.x,z:s.z,elevation:s.y-1.55};const a=m15Mix(p).find(x=>x.id==='reactor');const b=m15Mix(p,0,['purge']).find(x=>x.id==='reactor');assert.ok(a.level>0);if(b)assert.ok(Math.abs(b.level/a.level-.06)<1e-8);
 assert.equal(M15_SOUND_SOURCES.find(x=>x.id==='vent-archives').kind,'server');assert.equal(M15_SOUND_SOURCES.find(x=>x.id==='vent-lab').kind,'vent');
 assert.equal(M15_AUDIO_FILES.field,'./audio/cc0-m15/resonance.ogg');assert.equal(M15_AUDIO_FILES.electronic,'./audio/cc0-m15/console.ogg');
});
