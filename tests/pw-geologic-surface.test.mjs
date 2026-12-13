import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as GL from '../dist/vendor/three.module.min.js';
import * as GPU from '../dist/vendor/three.webgpu.min.js';
import {bakeGeologicalAtlas,createGeologicalSurface,geologicalChapterIds,geologicalTexel} from '../dist/pw-geologic-surface.js';

test('one continuous periodic atlas has distinct bedding profiles for all changed scenes',()=>{
 assert.deepEqual(geologicalChapterIds,[6,7,11,12,13,14,15,16,19,20]);
 const signatures=[];
 for(const n of geologicalChapterIds){
  const px=bakeGeologicalAtlas(n,18);
  signatures.push(Array.from(px).join(','));
  for(const [u,v] of [[.183,.97],[-.387,.31],[.92,-.73]])for(let c=0;c<4;c++){
   const k=geologicalTexel(n,u,v)[c];
   assert.ok(k>=0&&k<=1);
   assert.ok(Math.abs(k-geologicalTexel(n,u+1,v+1)[c])<1e-8);
  }
  for(const c of [0,3])assert.ok(new Set(px.filter((v,k)=>k%4===c)).size>22);
 }
 assert.equal(new Set(signatures).size,10);
});
test('gl standard material keeps compatible alpha, vertex tint, and displacement state',async()=>{
 const layer=createGeologicalSurface(GL,16,{compact:true}),water=new GL.MeshBasicMaterial({color:0xabcdef});
 const m=new GL.MeshStandardMaterial({color:0x64777a,vertexColors:true,transparent:true,opacity:.8,displacementScale:.33});
 let prior=0;m.onBeforeCompile=()=>{prior++;};const first=m.color.getHex();
 assert.equal(layer.bind(m,{wet:true}),m);
 assert.equal(layer.bind(water),water);
 assert.equal(water.userData.pwGeology,undefined);
 assert.ok(m.vertexColors&&m.transparent);
 assert.equal(m.color.getHex(),first);assert.equal(m.opacity,.8);assert.equal(m.displacementScale,.33);
 assert.equal(layer.texture.image.width,128);
 assert.equal(layer.texture.generateMipmaps,true);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};
 m.onBeforeCompile(shader,{});
 assert.equal(prior,1);assert.equal(shader.uniforms.pwStoneAtlas.value,layer.texture);
 assert.match(shader.vertexShader,/instanceMatrix/);
 assert.equal(shader.fragmentShader.match(/texture2D\(pwStoneAtlas/g).length,3);
 assert.match(shader.fragmentShader,/stoneAmp/);
 assert.equal(await layer.ready,false);
 let calls=0;layer.texture.addEventListener('dispose',()=>calls++);
 layer.dispose();layer.dispose();assert.equal(calls,1);
});
test('Three WebGPU material conversion retains world-projected color, roughness and normal nodes',()=>{
 const layer=createGeologicalSurface(GPU,19,{compact:true}),material=layer.bind(new GPU.MeshStandardMaterial());
 for(const key of ['colorNode','normalNode','roughnessNode'])assert.ok(material[key].isNode);
 assert.equal(material.map,null);
 const renderer=new GPU.WebGPURenderer({canvas:{style:{},addEventListener(){}}});
 const node=renderer.library.fromMaterial(material);
 assert.equal(node.isNodeMaterial,true);
 assert.equal(node.colorNode,material.colorNode);assert.equal(node.normalNode,material.normalNode);
 layer.dispose();
});
test('authored CC0 substrate atlas is compact and in the production asset tree',()=>{
 for(const a of ['beds','fault','shale']){
  const img=readFileSync(new URL('../dist/assets/pw-geology/'+a+'-packed.webp',import.meta.url));
  assert.equal(img.toString('ascii',8,12),'WEBP');assert.ok(img.length>14_000&&img.length<180_000);
 }
});
