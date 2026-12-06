import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {M20_METAL_ATLAS,createM20MetalAtlas} from '../dist/m20-metal-atlas.js';

test('one compressed shared atlas packs neutral albedo, OpenGL normals and roughness/metalness',()=>{
 const sizes=M20_METAL_ATLAS.map(n=>{
  const b=readFileSync(new URL('../dist/assets/m20-workshop/'+n,import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');return b.length;
 });
 assert.ok(sizes.reduce((a,b)=>a+b,0)<45000);
});

test('one download across multiple props; a UV-less primitive is untouched',async()=>{
 const downloaded=[],free=[];
 class Loader{async loadAsync(url){downloaded.push(url);return {dispose(){free.push(url);}};}}
 const atlas=createM20MetalAtlas({TextureLoader:Loader,SRGBColorSpace:'srgb',NoColorSpace:''},{compact:true});
 const A={normalScale:{setScalar(n){assert.equal(n,.49);}}},B={};
 const mesh=(uv,material)=>({isMesh:true,geometry:{attributes:{uv}},material});
 const scene={traverse(fn){fn(mesh(true,A));fn(mesh(false,B));}};
 assert.deepEqual(await Promise.all([atlas.apply(scene),atlas.apply(scene)]),[true,true]);
 assert.equal(downloaded.length,3);assert.equal(atlas.stats(),3);
 assert.equal(A.roughnessMap,A.metalnessMap);
 assert.equal(A.map.colorSpace,'srgb');assert.equal(A.normalMap.colorSpace,'');
 assert.equal(A.map.flipY,false);assert.equal(B.map,undefined);
 atlas.dispose();assert.equal(free.length,3);
});
