import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.core.min.js';
import {bindM07TrailPhoto,createM07WoodPhoto,M07_HF_TRAIL,M07_HF_WOOD} from '../dist/m07-hf-materials.js';
import {M07_TERRAIN_KINDS,m07TerrainKind,divideTerrainIndices} from '../dist/m07-ground-palette.js';
const src=f=>read(new URL('../dist/'+f,import.meta.url),'utf8');
const terrain=src('foret.js'),game=src('niveau7.js'),art=src('m07-art.js'),acoustics=src('m07-acoustics.js'),drive=src('m07-mill-drive.js');
const base=new URL('../dist/assets/m07/hf/',import.meta.url);
const manifest=JSON.parse(read(new URL('sources.json',base),'utf8'));
class Loader {calls=[];textures=[];constructor(fail=''){this.fail=fail}load(path,done,_,failed){this.calls.push(path);queueMicrotask(()=>{if(this.fail&&path.includes(this.fail)){failed();return;}const t=new T.Texture();this.textures.push(t);done(t);});}}
const tick=()=>new Promise(r=>setImmediate(r));
function mapChecks(t,srgb,repeat,low){assert.equal(t.colorSpace,srgb?T.SRGBColorSpace:T.NoColorSpace);assert.equal(t.wrapS,T.RepeatWrapping);assert.equal(t.wrapT,T.RepeatWrapping);assert.equal(t.repeat.x,repeat);assert.equal(t.repeat.y,repeat);assert.equal(t.minFilter,T.LinearMipmapLinearFilter);assert.equal(t.generateMipmaps,true);assert.equal(t.anisotropy,low?2:4);}
test('terrain uses full scan in normal profile; mobile only albedo, preserves original vertex tint/micro-normal',async()=>{
 for(const low of [false,true]){
  const loader=new Loader(),micro=new T.Texture(),fallback=new T.Texture(),m=new T.MeshStandardMaterial({color:new T.Color(.2,.3,.4),vertexColors:true,map:fallback,normalMap:micro}),info={expected:0,loaded:0,failed:0};
  const dispose=bindM07TrailPhoto(T,m,{loader,low,info});await tick();
  assert.equal(info.expected,low?1:3);assert.equal(info.loaded,info.expected);assert.equal(info.failed,0);assert.equal(m.vertexColors,true);assert.equal(m.color.r,.2);
  assert.deepEqual(loader.calls,low?[M07_HF_TRAIL.diff]:[M07_HF_TRAIL.diff,M07_HF_TRAIL.normal,M07_HF_TRAIL.rough]);
  mapChecks(m.map,true,200/2.2,low);if(low){assert.equal(m.normalMap,micro);assert.equal(m.roughnessMap,null);}else{mapChecks(m.normalMap,false,200/2.2,low);mapChecks(m.roughnessMap,false,200/2.2,low);}
  let releases=0;for(const t of loader.textures)t.addEventListener('dispose',()=>releases++);dispose();assert.equal(releases,info.expected);
 }
});
test('failed terrain scan leaves fallback material and avoids rejection',async()=>{
 const loader=new Loader('_diff_'),fallback=new T.Texture(),m=new T.MeshStandardMaterial({map:fallback}),info={expected:0,loaded:0,failed:0};
 bindM07TrailPhoto(T,m,{loader,low:false,info});await tick();assert.equal(m.map,fallback);assert.equal(info.failed,1);assert.equal(info.loaded,2);
});
test('oak maps shared by all actual material roles including late-added Blender objects, without modifying tints',async()=>{
 const loader=new Loader(),oak=createM07WoodPhoto(T,loader,{low:true}),m=oak.bind(new T.MeshStandardMaterial({color:0x584336}));await tick();
 const next=oak.bind(new T.MeshStandardMaterial({color:0x49392a}));assert.deepEqual(loader.calls,Object.values(M07_HF_WOOD));assert.equal(m.map,next.map);assert.equal(m.normalMap,next.normalMap);assert.equal(m.roughnessMap,next.roughnessMap);assert.equal(m.color.getHex(),0x584336);assert.equal(next.color.getHex(),0x49392a);
 mapChecks(m.map,true,1,true);mapChecks(m.normalMap,false,1,true);mapChecks(m.roughnessMap,false,1,true);let released=0;for(const t of loader.textures)t.addEventListener('dispose',()=>released++);oak.dispose();assert.equal(released,3);
});
function jpgDimensions(buf){let i=2;while(i<buf.length){if(buf[i++]!==255)continue;let marker=buf[i++];if(marker===0xd8||marker===0xd9)continue;let len=buf.readUInt16BE(i);if([0xc0,0xc1,0xc2].includes(marker))return [buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];i+=len;}throw new Error('Bad JPEG');}
test('all six maps resolve with exact checksums; normal and low profile texel budget strictly reduced',()=>{
 let full=0,low=0,bytes=0;assert.equal(manifest.textures.length,6);assert.equal(manifest.license,'CC0-1.0');
 for(const item of manifest.textures){let b=read(new URL(item.output,base));assert.deepEqual(jpgDimensions(b),[item.size,item.size]);assert.equal(b.length,item.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),item.output_sha256);full+=item.size**2;if(item.role==='oak'||item.map==='diff')low+=item.size**2;bytes+=b.length;}
 assert.equal(full,245760);assert.equal(low,163840);assert.ok(full<512**2+512**2);assert.ok(low<256**2+512**2);assert.ok(bytes+manifest.audio.bytes<328208);
});
test('original terrain group partition, triangles and collision data unchanged',()=>{
 assert.equal(M07_TERRAIN_KINDS.length,4);const p={slope:.16,river:20,path:11,built:false,cliff:false};assert.deepEqual([m07TerrainKind(p),m07TerrainKind({...p,path:.8}),m07TerrainKind({...p,river:4.1}),m07TerrainKind({...p,slope:.86}),m07TerrainKind({...p,built:true})],[0,1,1,2,3]);
 const tris=Uint16Array.from([0,1,2,3,4,5,6,7,8,9,10,11,0,3,6]),kind=Uint8Array.from([0,0,0,1,1,1,2,2,2,3,3,3]);const {order,groups}=divideTerrainIndices(tris,kind);assert.deepEqual(groups.map(g=>g.count),[6,3,3,3]);const tuples=a=>Array.from({length:a.length/3},(_,n)=>Array.from(a.slice(n*3,n*3+3)).join(',')).sort();assert.deepEqual(tuples(order),tuples(tris));
 assert.match(terrain,/colliders.push\(\.\.\.m07MillDriveColliders/);assert.match(terrain,/g.setIndex\(new T.BufferAttribute\(order,1\)\)/);
});
test('actual original transmission GLB has four existing oak UV materials; new material mapped without geometry changes',()=>{
 const b=read(new URL('../dist/assets/m07-moulin/transmission-ancienne.glb',import.meta.url));assert.equal(b.toString('ascii',0,4),'glTF');const n=b.readUInt32LE(12);const glb=JSON.parse(b.toString('utf8',20,20+n));
 const oak=glb.meshes.flatMap(x=>x.primitives).filter(x=>glb.materials[x.material].name.includes('Chêne'));assert.equal(oak.length,4);assert.ok(oak.every(x=>'TEXCOORD_0' in x.attributes));
 assert.match(drive,/oakPhoto.bind\(o.material\);o.material.color.multiplyScalar\(2.5\)/);
});
test('turbine recording credited, existing activation and HUD retained; creek unchanged',()=>{
 assert.match(acoustics,/id:'relay-cooling',room:'grotte',kind:'generator'.*on:\['turbine'\]/);
 assert.match(acoustics,/sourceCount:SOURCES.length,files:\{generator:'\.\/assets\/m07\/hf\/turbine-kaplan.mp3'/);
 assert.match(game,/createM07RiverSound\(audioCtx,riverInfo,waterY\)/);assert.match(game,/mountCombatHud\(/);assert.match(art,/world.disposeHFMaterials\(\)/);
 const b=read(new URL(manifest.audio.output,base));assert.equal(manifest.audio.freesound_id,553971);assert.equal(manifest.audio.license,'CC-BY-4.0');assert.equal(b.length,manifest.audio.bytes);assert.ok(b.length<114774+61563);assert.ok(b.subarray(0,3).toString()==='ID3'||b[0]===0xff);assert.match(read(new URL('LICENSE.md',base),'utf8'),/Walking\.With\.Microphones/);
});
