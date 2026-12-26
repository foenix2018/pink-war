import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.core.min.js';
import {createFoundryHF,FOUNDRY_HF_MAPS} from '../dist/m06-hf-materials.js';
const art=read(new URL('../dist/m06-art.js',import.meta.url),'utf8');
const game=read(new URL('../dist/niveau6.js',import.meta.url),'utf8');
const dressing=read(new URL('../dist/m06-dressing.js',import.meta.url),'utf8');
const acoustics=read(new URL('../dist/m06-acoustics.js',import.meta.url),'utf8');
const base=new URL('../dist/assets/m06/hf/',import.meta.url);
const manifest=JSON.parse(read(new URL('sources.json',base),'utf8'));
class Loader {calls=[]; textures=[];constructor(fail=''){this.fail=fail}load(path,done,_,failed){this.calls.push(path);queueMicrotask(()=>{if(this.fail&&path.includes(this.fail)){failed();return;}const t=new T.Texture();this.textures.push(t);done(t);});}}
test('real Three materials share gravel maps and retain colours, UV scale, normal intensity and mobile mipmaps',async()=>{
 const loader=new Loader(),hf=createFoundryHF(T,{loader,low:true}),m=new T.MeshStandardMaterial({color:0x938b80}),other=new T.MeshStandardMaterial({color:0x747d85});m.userData.tile=2;other.userData.tile=1.38;
 const [d,n,r]=await hf.bind('ballast',[{material:m,normal:.70},{material:other,normal:.62}]);
 assert.deepEqual(loader.calls,FOUNDRY_HF_MAPS.ballast);assert.equal(m.map,other.map);assert.equal(m.normalMap,other.normalMap);assert.equal(m.roughnessMap,other.roughnessMap);
 assert.equal(m.color.getHex(),0x938b80);assert.equal(other.color.getHex(),0x747d85);assert.equal(m.userData.tile,2);assert.equal(other.userData.tile,1.38);
 assert.equal(m.normalScale.x,.70);assert.equal(other.normalScale.x,.62);assert.equal(d.colorSpace,T.SRGBColorSpace);assert.equal(n.colorSpace,T.NoColorSpace);assert.equal(r.colorSpace,T.NoColorSpace);
 for(const t of [d,n,r]){assert.equal(t.wrapS,T.RepeatWrapping);assert.equal(t.wrapT,T.RepeatWrapping);assert.equal(t.minFilter,T.LinearMipmapLinearFilter);assert.equal(t.generateMipmaps,true);assert.equal(t.anisotropy,2);}
 let disposed=0;for(const t of [d,n,r])t.addEventListener('dispose',()=>disposed++);hf.dispose();assert.equal(disposed,3);
});
test('failed photo falls back to original material colour and disposed scene is not mutated',async()=>{
 let loader=new Loader('_diff_'),hf=createFoundryHF(T,{loader}),m=new T.MeshStandardMaterial({color:0xc69e42});
 await hf.bind('press',[{material:m,normal:.48}]);assert.equal(m.map,null);assert.ok(m.normalMap);assert.equal(m.color.getHex(),0xc69e42);hf.dispose();
 loader=new Loader();hf=createFoundryHF(T,{loader});m=new T.MeshStandardMaterial();let promise=hf.bind('press',[{material:m,normal:.48}]);hf.dispose();await promise;assert.equal(m.map,null);assert.equal(m.normalMap,null);
});
function jpgDimensions(buf){let i=2;while(i<buf.length){if(buf[i++]!==255)continue;let marker=buf[i++];if(marker===0xd8||marker===0xd9)continue;let len=buf.readUInt16BE(i);if([0xc0,0xc1,0xc2].includes(marker))return [buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];i+=len;}throw new Error('Bad JPEG');}
test('all six maps resolve and fit reduced GPU and transfer budget',()=>{
 let texels=0,bytes=0;assert.equal(manifest.textures.length,6);assert.equal(manifest.license,'CC0-1.0');
 for(const item of manifest.textures){let b=read(new URL(item.output,base));assert.deepEqual(jpgDimensions(b),[item.size,item.size]);assert.equal(b.length,item.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),item.output_sha256);texels+=item.size**2;bytes+=b.length;}
 assert.equal(texels,294912);assert.ok(texels<512**2+128**2+512**2);assert.ok(bytes+manifest.audio.bytes<167198);
});
test('existing Blender GLB has targeted material roles and original batch mapping still used',()=>{
 const b=gunzipSync(read(new URL('../dist/assets/m06/models/scrap-yard.glb.gz',import.meta.url)));assert.equal(b.toString('ascii',0,4),'glTF');const n=b.readUInt32LE(12);const glb=JSON.parse(b.toString('utf8',20,20+n));
 const count=r=>glb.meshes.flatMap(x=>x.primitives).filter(x=>glb.materials[x.material].name===r).length;
 assert.equal(count('pressPaint'),6);assert.equal(count('scrapBallast'),3);assert.equal(count('rubberSalvage'),2);
 assert.match(art,/hfPhoto.bind\('press',\[\{material:M.pressPaint/);assert.match(art,/hfPhoto.bind\('ballast',\[\{material:M.ballast.*material:M.scrapBallast/);
 assert.match(art,/loadScrapYard\(T,\{M,fenceMap:fenceTex,low\}\)/);
 assert.match(dressing,/InstancedMesh\(geometry,M.rubberSalvage,tireInstances.length\)/);
 assert.match(art,/M.rubberSalvage=std\(0x31343a,.93,0/);
});
test('assembly retains three breaker-gated emitters and vent ambience; no extra voices/files or gameplay HUD changes',()=>{
 for(const [role,id] of [['north','1'],['east','2'],['south','3']])assert.match(acoustics,new RegExp("id:'assembly-"+role+"',room:'chaine',kind:'generator'.*off:\\['disj-"+id+"'\\]"));
 assert.match(acoustics,/id:'furnace-extraction'.*kind:'vent'/);assert.match(acoustics,/id:'casting-cooling'.*kind:'vent'/);assert.match(acoustics,/id:'core-cooling'.*kind:'vent'/);
 assert.match(acoustics,/sourceCount:SOURCES.length,files:\{vent:.*generator:'\.\/assets\/m06\/hf\/machine-iccleste.mp3'/);
 assert.match(game,/mountCombatHud\(/);assert.match(game,/m06-art\.js\?v=.*hf-v1/);
 const b=read(new URL(manifest.audio.output,base));assert.equal(manifest.audio.freesound_id,260815);assert.equal(manifest.audio.license,'CC0-1.0');assert.equal(b.length,manifest.audio.bytes);assert.ok(b.length<61563);assert.ok(b.subarray(0,3).toString()==='ID3'||b[0]===0xff);
});

test('N6 dry gravel roughness is isolated from N5 and restores the original warm charcoal colour grade',()=>{
 const scan=manifest.textures.find(x=>x.output==='ballast_dry_rough_128.jpg');
 assert.ok(scan&&scan.role==='ballast'&&scan.map==='rough'&&scan.mean_pixel_8bit>=242&&scan.mean_pixel_8bit<=250);
 assert.match(art,/M.ballast=std\(0x9a8b76,1,0/);assert.match(art,/M.scrapBallast.color.setHex\(0x7e7b72\)/);
 assert.ok(FOUNDRY_HF_MAPS.ballast[2].endsWith('/m06/hf/ballast_dry_rough_128.jpg'));
});
