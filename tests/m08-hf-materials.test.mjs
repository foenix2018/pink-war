import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.core.min.js';
import {JANUS_HF_MAPS,createJanusHFPhotos} from '../dist/m08-hf-materials.js';
import {compactInverterRecording,createJanusInverterAudio,inverterMix} from '../dist/m08-inverter-audio.js';
const source=f=>read(new URL('../dist/'+f,import.meta.url),'utf8');
const active=source('m08-art-nano.js'),legacy=source('m08-art.js'),game=source('niveau8.js');
const manifestDir=new URL('../dist/assets/m08/hf/',import.meta.url);
const manifest=JSON.parse(read(new URL('sources.json',manifestDir),'utf8'));
class Loader {calls=[];textures=[];constructor(fail=''){this.fail=fail}load(path,done,_,failed){this.calls.push(path);const tex=new T.Texture();this.textures.push(tex);queueMicrotask(()=>{if(this.fail&&path.includes(this.fail)){failed();return;}tex.image={width:256,height:256};done(tex)});return tex;}}
const fallbackImage=()=>({width:1,height:1});const tick=()=>new Promise(r=>setImmediate(r));
function mapChecks(t,srgb,low){assert.equal(t.colorSpace,srgb?T.SRGBColorSpace:T.NoColorSpace);assert.equal(t.wrapS,T.RepeatWrapping);assert.equal(t.wrapT,T.RepeatWrapping);assert.equal(t.minFilter,T.LinearMipmapLinearFilter);assert.equal(t.generateMipmaps,true);assert.equal(t.anisotropy,low?2:4);}
test('true Three materials: shared scan before PWM material cloning and preserve rain normals, clearcoat and authored tint',async()=>{
 const loader=new Loader(),hf=createJanusHFPhotos(T,{loader,fallbackImage}),rain=new T.Texture(),wet=new T.Texture();
 const cab=new T.MeshPhysicalMaterial({color:0x415869,normalMap:rain,roughnessMap:wet,clearcoat:.73}),rail=new T.MeshStandardMaterial({color:0x66747a});
 hf.bind('steel',[rail],{normal:.23});hf.bind('steel',[cab],{albedoOnly:true});
 const clone=cab.clone();assert.equal(clone.map,rail.map);assert.equal(clone.normalMap,rain);assert.equal(clone.roughnessMap,wet);assert.equal(clone.clearcoat,.73);assert.equal(clone.color.getHex(),0x415869);assert.equal(clone.map.image.width,1);
 await tick();assert.equal(clone.map.image.width,256);assert.equal(loader.calls.length,3);mapChecks(rail.map,true,false);mapChecks(rail.normalMap,false,false);mapChecks(rail.roughnessMap,false,false);assert.equal(rail.normalScale.x,.23);
 let disposed=0;for(const t of loader.textures)t.addEventListener('dispose',()=>disposed++);hf.dispose();assert.equal(disposed,3);
});
test('mobile profile samples only two photo albedos, neutral fallback remains valid when optional maps fail',async()=>{
 const loader=new Loader('viaduct_diff'),hf=createJanusHFPhotos(T,{loader,low:true,fallbackImage});
 const v=new T.MeshStandardMaterial(),steel=new T.MeshStandardMaterial();hf.bind('viaduct',[v]);hf.bind('steel',[steel]);await tick();
 assert.deepEqual(loader.calls,[JANUS_HF_MAPS.viaduct.diff,JANUS_HF_MAPS.steel.diff]);assert.equal(v.map.image.width,1);assert.equal(v.normalMap,null);assert.equal(steel.roughnessMap,null);assert.equal(hf.stats().loaded,1);assert.equal(hf.stats().failed,1);mapChecks(steel.map,true,true);
 hf.dispose();
});
function jpeg(buf){let i=2;while(i<buf.length){if(buf[i++]!==255)continue;let marker=buf[i++];if(marker===0xd8||marker===0xd9)continue;let len=buf.readUInt16BE(i);if([0xc0,0xc1,0xc2].includes(marker))return [buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];i+=len;}throw new Error('Bad JPEG');}
test('checksums of six genuine photo maps and unchanged corrugated map sharing keep budget below one 512² duplicate',()=>{
 let full=0,low=0,bytes=0;assert.equal(manifest.textures.length,6);assert.equal(manifest.license,'CC0-1.0');
 for(const item of manifest.textures){let b=read(new URL(item.output,manifestDir));assert.deepEqual(jpeg(b),[item.size,item.size]);assert.equal(b.length,item.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),item.output_sha256);full+=item.size**2;if(item.map==='diff')low+=item.size**2;bytes+=b.length;}
 assert.equal(full,196608);assert.equal(low,131072);assert.ok(full<512**2);assert.ok(low<512**2);
 for(const s of [active,legacy]){
  assert.match(s,/const sharedCorrugated=.*map:M.corrugated.map/);
  assert.match(s,/M.bayLiner=sharedCorrugated\(0x8c999d,.72,.40,3.15\)/);assert.match(s,/M.bayLinerAlt=sharedCorrugated\(0x7d8b90,.74,.39,3.69\)/);
  assert.match(s,/M.coreHDWall=sharedCorrugated\(0x515e6b,.51,.61,2.28/);
  assert.match(s,/M.refTruckSkin=new T.MeshPhysicalMaterial\(\{color:0x8795a1,map:M.corrugated.map/);
 }
 assert.ok(bytes+manifest.audio.bytes<46749);
});
test('actual compact original truck PWM contains body/cab/rail roles; texture aliases and wet materials remain',()=>{
 const b=read(new URL('../dist/assets/m08/models/semi_truck_janus_compact.pwm',import.meta.url));assert.equal(b.toString('ascii',0,4),'PWM1');const n=b.readUInt32LE(4);const model=JSON.parse(b.toString('utf8',8,8+n));const roles=model.primitives.map(x=>x.material);
 for(const role of ['truckCab','truckBody','truckRail'])assert.ok(roles.includes(role));
 for(const s of [active,legacy]){
  assert.match(s,/hfPhoto.bind\('steel',\[M.truckCab,M.truckBody,M.refTruckCab\],\{albedoOnly:true\}\)/);
  assert.match(s,/hfPhoto.bind\('viaduct',\[M.viaductConcrete\],\{normal:.46\}\)/);
  assert.match(s,/hfPhoto.bind\('steel',\[M.archiveGirder,M.archiveRail,M.viaductSteel,M.shopHDRoller/);
  assert.match(s,/truckPaint=.*new T.MeshPhysicalMaterial\(/);assert.match(s,/roughnessMap:wetMicro,normalMap:wetMetalNormal/);
  assert.match(s,/semi_truck_janus_compact':'semi_truck_janus_hd'/);assert.match(s,/hfPhoto.dispose\(\)/);
 }
 assert.match(game,/mountCombatHud\(/);assert.match(game,/m08-art-nano.js\?v=.*hf-v1/);
});
function mockAudio(){
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;},setValueAtTime(v){this.value=v;}});
 const node=()=>({connect(x){return x;},disconnect(){}});
 const ctx={sampleRate:48000,state:'running',currentTime:1,destination:node(),starts:0,stops:0,buffer:null,createBuffer(ch,length,sampleRate){let arrays=Array.from({length:ch},()=>new Float32Array(length));return {numberOfChannels:ch,length,sampleRate,duration:length/sampleRate,getChannelData(c){return arrays[c];}};},createGain(){return {...node(),gain:param()};},createStereoPanner(){return {...node(),pan:param()};},createBufferSource(){let s={...node(),start(){ctx.starts++;ctx.buffer=s.buffer;},stop(){ctx.stops++;}};return s;},async decodeAudioData(){let b=ctx.createBuffer(1,48000*3.84,48000);b.getChannelData(0).fill(.07);return b;}};
 return ctx;
}
test('recorded transformer is compacted to <=16kHz mono with loop crossfade and same audible location/pan',async()=>{
 const C=mockAudio(),a=createJanusInverterAudio(C,{load:async()=>new ArrayBuffer(16)});
 assert.equal(await a.ready,true);a.update({x:20,z:0},true);assert.equal(C.starts,1);assert.equal(C.buffer.numberOfChannels,1);assert.equal(C.buffer.sampleRate,16000);assert.ok(C.buffer.duration<4);assert.ok(C.buffer.getChannelData(0)[0]>.06);
 assert.equal(a.stats().recorded,true);assert.equal(a.stats().gain,inverterMix({x:20,z:0},true).gain);a.update({x:20,z:0},true);assert.equal(C.starts,1);a.mute();assert.equal(a.stats().gain,0);a.dispose();assert.equal(C.stops,1);
});
test('failed recorded load uses original synthesized buffer and no extra voices; official provenance maintained',async()=>{
 const C=mockAudio(),a=createJanusInverterAudio(C,{load:async()=>{throw Error('offline');}});assert.equal(await a.ready,false);a.update({x:20,z:0},true);assert.equal(C.starts,1);assert.equal(C.buffer.sampleRate,22050);assert.equal(C.buffer.duration,4);assert.equal(a.stats().recorded,false);assert.ok(C.buffer.getChannelData(0).some(x=>x!==0));a.dispose();
 assert.equal(manifest.audio.freesound_id,349688);assert.equal(manifest.audio.license,'CC0-1.0');const b=read(new URL(manifest.audio.output,manifestDir));assert.equal(b.length,manifest.audio.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),manifest.audio.sha256);assert.ok(b.length<30000);
});

