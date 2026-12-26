import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {JANUS_PHOTOS,JANUS_UV_METRES,janusPhotoMaps,projectJanusPhotoUV} from '../dist/m04-hf-materials.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
const dir='assets/m04bis/hf/';
function jpegDims(b){
 assert.equal(b.readUInt16BE(0),0xffd8);
 let i=2;
 while(i+9<b.length){
  if(b[i++]!==255)throw new Error('Bad JPEG marker');
  while(b[i]===255)i++;
  const marker=b[i++],len=b.readUInt16BE(i);
  if([0xc0,0xc1,0xc2,0xc3].includes(marker))return [b.readUInt16BE(i+5),b.readUInt16BE(i+3)];
  if(marker===0xda||marker===0xd9)break;i+=len;
 }
 throw Error('JPEG size missing');
}
test('Real Three.js materials bind their matching diffuse, normal and roughness textures once per family; clones share each texture',()=>{
 const loaded=[];const tex=(file,srgb,folder)=>{
  const t=new T.Texture();t.name=file;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;loaded.push({file,srgb,folder,t});return t;
 };
 for(const [role,spec] of Object.entries(JANUS_PHOTOS)){
  const maps=janusPhotoMaps(tex,role);
  const material=new T.MeshStandardMaterial({...maps,normalScale:new T.Vector2(.33,.33),roughness:.7,metalness:.4});
  const clone=material.clone();for(const key of ['map','normalMap','roughnessMap']){
   assert.equal(clone[key],material[key]);assert.equal(material[key].repeat.x,JANUS_UV_METRES/spec.metres);assert.equal(material[key].repeat.y,JANUS_UV_METRES/spec.metres);
  }
  assert.equal(material.map.colorSpace,T.SRGBColorSpace);assert.equal(material.normalMap.colorSpace,T.NoColorSpace);assert.equal(material.roughnessMap.colorSpace,T.NoColorSpace);
 }
 assert.equal(loaded.length,6);assert.ok(loaded.every(e=>e.folder==='m04bis/hf'));
 assert.throws(()=>janusPhotoMaps(tex,'m01'));
});
test('Actual BoxGeometry and extruded geometry retain positions, normals and indices; meter projection has 0.5 m tread tiles',()=>{
 const geometries=[new T.BoxGeometry(1,.19,2),new T.ExtrudeGeometry(new T.Shape().moveTo(0,0).lineTo(1,0).lineTo(1,.5).lineTo(0,.5).lineTo(0,0),{depth:.13,bevelEnabled:false})];
 for(const g of geometries){
  const before=Array.from(g.attributes.position.array),normals=Array.from(g.attributes.normal.array),idx=g.index&&Array.from(g.index.array);
  projectJanusPhotoUV(g,4,-42);
  assert.deepEqual(Array.from(g.attributes.position.array),before);assert.deepEqual(Array.from(g.attributes.normal.array),normals);assert.deepEqual(g.index&&Array.from(g.index.array),idx);
  assert.ok(Array.from(g.attributes.uv.array).every(Number.isFinite));
  const {uv,position,normal}=g.attributes;
  for(let i=0;i<uv.count;i++){
   const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
   const u=nx>ny&&nx>nz?position.getZ(i):position.getX(i),v=ny>=nx&&ny>=nz?position.getZ(i):position.getY(i);
   assert.ok(Math.abs((uv.getX(i)*JANUS_UV_METRES-(u+4*.13))/.5)<1e-5);
   assert.ok(Math.abs((uv.getY(i)*JANUS_UV_METRES-(v-42*.17))/.5)<1e-5);
  }
 }
 assert.equal(JANUS_PHOTOS.tread.metres,.5);assert.equal(JANUS_PHOTOS.coating.metres,1);
});
test('Complete actual JPEG maps and reduced transferred bytes / GPU texel budget',()=>{
 let bytes=0;
 for(const [role,{sizes}] of Object.entries(JANUS_PHOTOS))
  for(const [i,name] of ['diff','nor','rough'].entries()){
   const b=source(dir+role+'_'+name+'_'+sizes[i]+'.jpg');bytes+=b.length;assert.deepEqual(jpegDims(b),[sizes[i],sizes[i]]);
  }
 const oldBytes=121039+34423+84785+25126+19920+15923;
 assert.ok(bytes<oldBytes,bytes+' > '+oldBytes);
 const oldActive=1024**2*2+512**2+96**2+512**2;
 const newActive=Object.values(JANUS_PHOTOS).flatMap(s=>s.sizes).reduce((a,s)=>a+s*s,0);
 assert.ok(newActive<oldActive,'new > old active GPU texture texels');
});
test('N4 actual art path uses one shared photographed family on all tread pieces, preserves floor and HUD behavior',()=>{
 const art=source('m04bis-art.js').toString(),play=source('niveau4.js').toString();
 assert.match(art,/M\.rust=new T\.MeshStandardMaterial\(\{color:0x9ca6ad,\.\.\.janusPhotoMaps\(tex,'coating'\)/);
 assert.match(art,/const catwalkFloor=new T\.MeshStandardMaterial\(\{color:0x90979d,\.\.\.janusPhotoMaps\(tex,'tread'\)/);
 assert.match(art,/const crownTread=catwalkFloor\.clone\(\)/);
 assert.match(art,/const gantryDeckSteel=crownTread\.clone\(\)/);
 assert.match(art,/const gantryRampTread=crownTread\.clone\(\)/);
 assert.match(art,/if\(f\.id==='rampe-portique'\)projectJanusPhotoUV\(g,x,z\)/);
 assert.match(art,/projectJanusPhotoUV\(tread,x,z\)/);
 assert.doesNotMatch(art,/function pressedDeckNormal\(/);
 assert.match(art,/if\(f\.id==='portique'\)gantryTread\(f\)/);
 assert.match(play,/from '\.\/m04bis-art\.js\?v=[^']+-hf-materials-1'/);
 assert.match(play,/createM04BisArt\(T,scene/);
 assert.match(play,/mountCombatHud/);
});
test('Both physical assets have exact HF provenance of diffuse, OpenGL normal and roughness under CC0',()=>{
 const p=JSON.parse(source(dir+'sources.json'));assert.equal(p.sources.length,6);
 assert.equal(p.revision,'1e9f0c560ef92f1422dbaa3f2e8776f4903648f1');
 for(const role of Object.keys(JANUS_PHOTOS)){
  const s=p.sources.filter(s=>s.role===role);assert.equal(s.length,3);assert.deepEqual(s.map(s=>s.channel),['diff','nor_gl','rough']);
  for(const row of s){assert.equal(row.asset,JANUS_PHOTOS[role].asset);assert.equal(row.license,'CC0-1.0');assert.ok(row.source.includes(p.revision));assert.match(row.sha256,/^[a-f0-9]{64}$/)}
 }
});
