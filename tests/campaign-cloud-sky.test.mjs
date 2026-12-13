import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {CLOUD_PROFILES,attachCloudFallback,bakeCloudPanorama,buildCampaignCloudSky,placeSkyDome} from '../dist/campaign-cloud-sky.js';
const source=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('each authored exterior produces a non-uniform, deterministic cloud layer with no panorama seam',()=>{
 const W=192,sigs=[];
 for(const id of Object.keys(CLOUD_PROFILES)){
  const a=bakeCloudPanorama(id,{width:W}),rows=[53,60,67,75,83];
  let range=0,seam=0;
  for(const y of rows){
   const line=Array.from({length:W},(_,x)=>a.pixels[(y*W+x)*4]);
   range=Math.max(range,Math.max(...line)-Math.min(...line));seam=Math.max(seam,Math.abs(line.at(-1)-line[0]));
  }
  assert.ok(range>10,id);assert.ok(seam<10,id+' seam '+seam);
  sigs.push(Buffer.from(a.pixels).subarray(53*W*4,61*W*4).toString('base64'));
 }
 assert.equal(new Set(sigs).size,sigs.length);
 assert.deepEqual(bakeCloudPanorama(11,{width:192}),bakeCloudPanorama(11,{width:192}));
});
test('mobile sky is a bounded texture, cannot dispose a replacement photograph',()=>{
 const scene=new T.Scene(),sky=attachCloudFallback(T,scene,11,{low:true});
 assert.equal(sky.texture.image.width,384);
 assert.equal(sky.texture.image.height,192);
 assert.equal(sky.texture.mapping,T.EquirectangularReflectionMapping);
 assert.equal(sky.texture.generateMipmaps,false);
 const replacement=new T.Texture();scene.background=replacement;sky.dispose();assert.equal(scene.background,replacement);
 const ground=new T.Scene(),s=buildCampaignCloudSky(T,ground,18,{surface:true});assert.equal(s.mapping,T.UVMapping);
});
test('camera-following photo dome cannot be clipped by a narrow drone far plane',()=>{
 const sky=new T.Mesh(new T.SphereGeometry(1600,12,8),new T.MeshBasicMaterial());
 const camera=new T.PerspectiveCamera(63,1,.05,110);camera.position.set(6,19,32);camera.updateMatrixWorld(true);
 placeSkyDome(sky,camera);
 assert.deepEqual(sky.position.toArray(),[6,19,32]);assert.ok(1600*sky.scale.x<camera.far);
});
test('covered transit and refuge do not get a cloud panorama',()=>{
 assert.match(source('m02bis-play.js'),/scene\.background=street\?streetClouds:insideSky/);
 assert.match(source('chapter-horizon.js'),/setOutside\(!profile\.underground\)/);
 assert.match(source('planque.js'),/scene\.background=exterior\?\(art\?\.exteriorSky\?\?refugeClouds\):INTERIOR_BACKGROUND/);
});
