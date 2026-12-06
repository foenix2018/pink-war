import test from 'node:test';
import assert from 'node:assert/strict';
import {capRefugeGltfImages} from '../dist/refuge-civil-textures.js';
import {refugeStartupPolicy} from '../dist/refuge-startup.js';
const loaderFor=parser=>({register(install){return install(parser);}});
test('isolated GLTF loader does not retain oversized embedded textures, or resize small ones',async()=>{
 let active=0,peak=0,closes=0;const draws=[];
 const source={data:{width:2048,height:1024,close:()=>closes++}};
 const small={data:{width:512,height:256}};
 const parser={async loadImageSource(i){
  active++;peak=Math.max(peak,active);await Promise.resolve();active--;
  return {source:i===0?source:small};
 }};
 capRefugeGltfImages(loaderFor(parser),768,{createCanvas:()=>({getContext(id,options){
  assert.equal(id,'2d');assert.equal(options.alpha,true);
  return{drawImage(im,x,y,w,h){draws.push([im.width,im.height,w,h]);}};
 }})});
 const [a,b,c]=await Promise.all([parser.loadImageSource(0),parser.loadImageSource(1),parser.loadImageSource(0)]);
 assert.equal(peak,1);assert.equal(closes,1);assert.equal(a.source,c.source);assert.equal(a.source,source);assert.equal(b.source,small);
 assert.deepEqual(draws,[[2048,1024,768,384]]);assert.equal(source.data.width,768);assert.equal(source.data.height,384);
});
test('failed decode does not block the rest and failed resampling keeps usable artwork',async()=>{
 const source={data:{width:1024,height:1024,close(){throw Error('must not close');}}};
 const parser={async loadImageSource(i){if(i===0)throw Error('missing');return {source};}};let warned=0;
 capRefugeGltfImages(loaderFor(parser),512,{createCanvas:()=>({getContext:()=>null}),logger:()=>warned++});
 const [a,b]=await Promise.allSettled([parser.loadImageSource(0),parser.loadImageSource(1)]);
 assert.equal(a.status,'rejected');assert.equal(b.status,'fulfilled');assert.equal(b.value.source.data.width,1024);assert.equal(warned,1);
});
test('compact refuge shares one armor rig; ultra desktop and headset keep uncapped civilian textures',()=>{
 const g={pixelRatioCap:1.6,maxPixels:2000000};
 const phone=refugeStartupPolicy({...g,phone:true}),economy=refugeStartupPolicy({...g,mac:true,economy:true});
 assert.equal(phone.civilTextureEdge,768);assert.equal(economy.civilTextureEdge,1024);assert.ok(phone.staged&&economy.staged);
 assert.equal(refugeStartupPolicy(g,{safe:true}).civilTextureEdge,512);
 assert.equal(refugeStartupPolicy({...g,headset:true}).civilTextureEdge,0);
 assert.equal(refugeStartupPolicy({...g,mac:true}).staged,false);
});
