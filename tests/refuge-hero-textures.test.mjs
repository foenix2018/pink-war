import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createRefugeHeroTextureLoader,refugeHeroTextureSize} from '../dist/refuge-hero-textures.js';

test('mobile texture cap preserves aspect ratio, alpha and small maps',()=>{
 assert.deepEqual(refugeHeroTextureSize(1024,1332,512),[394,512]);
 assert.deepEqual(refugeHeroTextureSize(1024,1024,384),[384,384]);
 assert.deepEqual(refugeHeroTextureSize(256,128,512),[256,128]);
 assert.throws(()=>refugeHeroTextureSize(0,128,512));
});
test('armour and visor share one compact image but preserve sampling and color options', async()=>{
 let active=0,peak=0,decoded=0;const draws=[];
 const loader=createRefugeHeroTextureLoader(T,512,{
  loadImage:async url=>{active++;peak=Math.max(peak,active);decoded++;await Promise.resolve();active--;return {src:url,naturalWidth:1024,naturalHeight:1332};},
  createCanvas:()=>({getContext(type,opts){assert.equal(type,'2d');assert.equal(opts.alpha,true);return{drawImage(im,x,y,w,h){draws.push([im.src,w,h]);}};}}),
 });
 const [base,visor,ao]=await Promise.all([loader('/carbon.png'),loader('/carbon.png',{tile:2}),loader('/ao.jpg',{srgb:false,repeat:false,channel:1,flipY:false})]);
 assert.strictEqual(base.source,visor.source);assert.notStrictEqual(base,visor);assert.equal(base.repeat.x,1);assert.equal(visor.repeat.x,2);
 assert.equal(ao.colorSpace,T.NoColorSpace);assert.equal(ao.wrapS,T.ClampToEdgeWrapping);assert.equal(ao.channel,1);assert.equal(ao.flipY,false);
 assert.equal(peak,1);assert.equal(decoded,2);assert.deepEqual(draws,[['/carbon.png',394,512],['/ao.jpg',394,512]]);
 assert.strictEqual(await loader('/carbon.png'),base);
});
test('one bad texture neither poisons the queue nor prevents a subsequent retry', async()=>{
 let count=0;
 const loader=createRefugeHeroTextureLoader(T,512,{loadImage:async url=>{
  if(url==='/bad'&&++count===1)throw Error('missing');
  return {width:64,height:64};
 }});
 const [first,other]=await Promise.allSettled([loader('/bad'),loader('/other')]);
 assert.equal(first.status,'rejected');assert.equal(other.status,'fulfilled');
 assert.equal((await loader('/bad')).image.width,64);
});

test('compact refuge requests baked maps rather than decoding larger originals',async()=>{
 const root=new URL('../dist/assets/heroes/',import.meta.url),seen=[];
 const load=createRefugeHeroTextureLoader(T,384,{loadImage:async url=>{
  seen.push(url);const bytes=await import('node:fs/promises').then(fs=>fs.readFile(new URL(url)));
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  return {width:384,height:384};
 }});
 const original=new URL('uc_carbon_diff.jpg',root).href;
 const [plate,visor]=await Promise.all([load(original),load(original,{tile:2})]);
 assert.strictEqual(plate.source,visor.source);
 assert.equal(plate.image.width,384);
 assert.deepEqual(seen,[new URL('refuge-384/uc_carbon_diff.webp',root).href]);
});
