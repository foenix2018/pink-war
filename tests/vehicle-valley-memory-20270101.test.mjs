import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {compressValleyMaps,unpackValleyTexture} from '../dist/vallee-astc.mjs';
import {createCabinSlot} from '../dist/shaheen-cockpit-slot.mjs';
const a=n=>new URL('../dist/assets/vallee/astc/'+n+'.pwt.gz',import.meta.url);
const input=n=>gunzipSync(fs.readFileSync(a(n)));
test('The nine PWT1 maps retain full dimensions and all mip levels at 4x4',()=>{
 let src=0,dst=0;
 for(const [name,w,h,srgb] of [['relief-0',1024,1024,false],...['relief-1','relief-2','relief-3','entree-1','entree-2','entree-3','entree-4','entree-0'].map(n=>[n,512,512,!['relief-2','entree-0'].includes(n)])]){
  const spec=['','',name,w,h,srgb],b=input(name),mips=unpackValleyTexture(b,spec);
  assert.equal(mips[0].width,w);assert.equal(mips[0].height,h);
  assert.equal(mips.at(-1).width,1);assert.equal(mips.at(-1).height,1);
  src+=mips.reduce((s,m)=>s+4*m.width*m.height,0);dst+=mips.reduce((s,m)=>s+m.data.byteLength,0);
  assert.throws(()=>unpackValleyTexture(b.subarray(0,-1),spec));
  assert.throws(()=>unpackValleyTexture(b,['','',name,w+1,h,srgb]));
 }
 assert.ok(src-dst>11.99*1024**2);
});
test('ASTC capability, dimensions, corruption fallback and texture properties',async()=>{
 const root=new T.Group(),m=new T.MeshStandardMaterial(),t=new T.Texture({width:512,height:512});t.name='mat-beton-c';t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.set(2,3);t.offset.set(.2,.3);t.channel=1;m.map=t;root.add(new T.Mesh(new T.BoxGeometry(1,1,1),m));
 const astc={isWebGLRenderer:true,extensions:{has:k=>k==='WEBGL_compressed_texture_astc'}};
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>{throw Error('network simulation');};await compressValleyMaps(T,root,astc,'entree');assert.equal(m.map,t);
  globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new Uint8Array([0]).buffer});await compressValleyMaps(T,root,astc,'entree');assert.equal(m.map,t);
  globalThis.fetch=async()=>{const b=input('entree-2');return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};};
  await compressValleyMaps(T,root,{isWebGLRenderer:true,extensions:{has:()=>false}},'entree');assert.equal(m.map,t);
  await compressValleyMaps(T,root,astc,'entree');assert.ok(m.map.isCompressedTexture);
  assert.equal(m.map.colorSpace,t.colorSpace);assert.equal(m.map.channel,1);assert.equal(m.map.wrapS,T.RepeatWrapping);assert.equal(m.map.repeat.y,3);assert.equal(m.map.offset.x,.2);assert.equal(m.map.generateMipmaps,false);assert.equal(m.map.mipmaps.length,10);
 }finally{globalThis.fetch=original;}
});
test('Cockpit cache retains quick switches, discards prolonged idle, reloads without accumulation',async()=>{
 let loads=0,disposes=0;
 const model=()=>{const root=new T.Group();for(const k of ['L','R'])for(const [p,s] of [['PW_STICK_',''],['PW_BOOT_','_BAS'],['PW_BOOT_','_HAUT']]){const n=new T.Group();n.name=p+k+s;root.add(n);}const g=new T.BoxGeometry(1,1,1);g.addEventListener('dispose',()=>disposes++);root.add(new T.Mesh(g,new T.MeshBasicMaterial()));return root;};
 const node={dataset:{},style:{setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}}};
 const r={autoClear:true,getSize:v=>v.set(852,393),render(){},clearDepth(){}};
 const e={mode:'pilote',phase:'sol',moteurs:[false,false,false,false]},sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const slot=createCabinSlot(T,async()=>{loads++;return {root:model()};},()=>node,()=>null,{idleMillis:50});
 try{
  slot.draw(r,.02,{},e,'fps');await sleep(5);assert.ok(slot.draw(r,.02,{},e,'fps'));assert.equal(loads,1);
  slot.draw(r,.02,{},e,'third');await sleep(5);assert.equal(disposes,0);
  assert.ok(slot.draw(r,.02,{},e,'fps'));await sleep(65);assert.ok(slot.draw(r,.02,{},e,'fps'));assert.equal(loads,1);assert.equal(disposes,0);
  slot.draw(r,.02,{},e,'third');await sleep(70);assert.equal(slot.diagnostic().status,'idle');assert.equal(disposes,1);
  slot.draw(r,.02,{},e,'fps');await sleep(5);assert.ok(slot.draw(r,.02,{},e,'fps'));assert.equal(loads,2);assert.equal(disposes,1);
 }finally{slot.release();}
 assert.equal(disposes,2);
});
