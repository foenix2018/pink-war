import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {bindLigne9Photo,LIGNE9_HF_PHOTOS} from '../dist/m05-hf-materials.js';
const art=read(new URL('../dist/ligne9-art.js',import.meta.url),'utf8');
const game=read(new URL('../dist/ligne9.js',import.meta.url),'utf8');
const acoustic=read(new URL('../dist/ligne9-acoustics.js',import.meta.url),'utf8');
const base=new URL('../dist/assets/ligne9/hf/',import.meta.url);
const manifest=JSON.parse(read(new URL('sources.json',base),'utf8'));
class Loader { calls=[];constructor(fail=''){this.fail=fail}load(path,done,_,failed){this.calls.push(path);queueMicrotask(()=>path.includes(this.fail)&&this.fail?failed():done(new T.Texture()));} }
test('three PBR channels shared by objects; repeat, colour spaces, mipmaps, and mobile anisotropy correct',async()=>{
 for(const role of Object.keys(LIGNE9_HF_PHOTOS)){
  const loader=new Loader(), mats=[new T.MeshStandardMaterial(),new T.MeshStandardMaterial()];
  mats[0].color.setHex(0x2f4a63);mats[0].side=T.DoubleSide;
  const oldColor=mats[0].color.getHex();let loaded=0;
  const result=await bindLigne9Photo(T,loader,'assets/ligne9/',role,mats,{low:true,onLoad:()=>loaded++});
  assert.equal(loaded,3);assert.equal(loader.calls.length,3);
  assert.equal(mats[0].map,mats[1].map);assert.equal(mats[0].normalMap,mats[1].normalMap);assert.equal(mats[0].roughnessMap,mats[1].roughnessMap);
  for(const [idx,tex] of Object.values(result).entries()){assert.equal(tex.wrapS,T.RepeatWrapping);assert.equal(tex.wrapT,T.RepeatWrapping);assert.equal(tex.colorSpace,idx===0?T.SRGBColorSpace:T.NoColorSpace);assert.equal(tex.minFilter,T.LinearMipmapLinearFilter);assert.equal(tex.generateMipmaps,true);assert.equal(tex.anisotropy,2);}
  assert.equal(mats[0].userData.tile,LIGNE9_HF_PHOTOS[role].metres);assert.equal(mats[0].color.getHex(),oldColor);assert.equal(mats[0].side,T.DoubleSide);assert.equal(mats[0].normalScale.x,LIGNE9_HF_PHOTOS[role].normal);
 }
});
test('failed photo falls back to original material colour without rejecting',async()=>{
 const m=new T.MeshStandardMaterial({color:0x5d4532}), old=m.color.getHex();
 await bindLigne9Photo(T,new Loader('_diff_'),'assets/ligne9/','boards',[m]);
 assert.equal(m.map,null);assert.ok(m.normalMap);assert.ok(m.roughnessMap);assert.equal(m.color.getHex(),old);
});
function jpgDimensions(buf){let i=2;while(i<buf.length){if(buf[i++]!==255)continue;let marker=buf[i++];if(marker===0xd8||marker===0xd9)continue;let len=buf.readUInt16BE(i);if([0xc0,0xc1,0xc2].includes(marker))return [buf.readUInt16BE(i+5),buf.readUInt16BE(i+3)];i+=len;}throw new Error('Bad JPEG');}
test('all nine authentic files match dimensions and reduced aggregate texture budget',()=>{
 let texels=0;assert.equal(manifest.textures.length,9);assert.equal(manifest.license,'CC0-1.0');
 for(const item of manifest.textures){let b=read(new URL(item.output,base));assert.deepEqual(jpgDimensions(b),[item.size,item.size]);assert.equal(b.length,item.bytes);assert.match(item.official_source,/polyhaven\.com\/a\//);texels+=item.size**2;}
 assert.ok(texels<=256**2+512**2);
});
test('existing shelter, objects, and trackbed all bind locally; canonical campaign HUD retained',()=>{
 assert.match(art,/'boards',\[M\.shelterFloor,M\.wood\]/);
 assert.match(art,/'ballast',\[M\.trackbed,M\.floorBallast,M\.lowTrackBallast\]/);
 assert.match(art,/'linen',\[M\.fabric,M\.canvasRed,M\.canvasBlue\]/);
 assert.doesNotMatch(art,/const salvagedBoards|gravel_embedded_concrete_diff_512/);
 assert.match(game,/mountCombatHud\(/);assert.match(game,/ligne9-art\.js\?v=.*hf-n5-v1/);
});
test('real pump audio stays in existing local source mixer and file is valid MP3',()=>{
 assert.match(acoustic,/generator:'\.\/assets\/ligne9\/hf\/pump-ondrosik\.mp3'/);assert.match(acoustic,/id:'pump-a'.*kind:'generator'/);assert.match(acoustic,/id:'p9-'\+z.*kind:'generator'/);
 assert.match(acoustic,/sourceCount:SOURCES.length/);
 assert.equal(manifest.audio.freesound_id,242488);assert.equal(manifest.audio.author,'ondrosik');
 const b=read(new URL(manifest.audio.output,base));assert.ok(b.length<61563);assert.ok(b.subarray(0,3).toString()==='ID3'||b[0]===0xff);
});
