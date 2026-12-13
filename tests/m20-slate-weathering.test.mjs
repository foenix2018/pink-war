import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {weatherVeilleRock,veilleRockWeights} from '../dist/m20-slate-weathering.js';
import {geologicalTexel,createGeologicalSurface} from '../dist/pw-geologic-surface.js';
import {readFileSync} from 'node:fs';

test('authored slate tile wraps in both directions and has mineral and relief variation',()=>{
 let a=1,b=0,oxide=0,deep=0;
 for(let j=0;j<20;j++)for(let i=0;i<20;i++){
  const u=(i+.13)/20,v=(j+.37)/20,g=geologicalTexel(20,u,v);
  for(const [x,y] of [[u+1,v],[u,v+1],[u-1,v-1]]){
   const h=geologicalTexel(20,x,y);assert.ok(g.every((c,k)=>Math.abs(c-h[k])<1e-8));
  }
  assert.ok(g.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
  a=Math.min(a,g[0]);b=Math.max(b,g[0]);if(g[0]>g[2])oxide++;if(g[3]<.25)deep++;
 }
 assert.ok(b-a>.34,'a slate cut can read darker than the faces');
 assert.ok(oxide>=10&&deep>=10);
});
test('world-scale grade separates steeper fractures from talus and keeps geometry and walkable slabs unchanged',()=>{
 let face=0,talus=0;
 for(let i=0;i<50;i++){
  const x=i*7.4-168,z=i*5.2-193;
  const cliff=veilleRockWeights(x,45,z,.19),flat=veilleRockWeights(x,-2,z,1);
  face+=cliff.face;talus+=flat.talus;
  assert.ok(cliff.face>=flat.face&&flat.talus>=cliff.talus);
 }
 assert.ok(face>8&&talus>12);
 const g=new T.PlaneGeometry(10,10,5,5).rotateX(-Math.PI*.5);
 const before=Array.from(g.attributes.position.array),ticks=new Float32Array(before.length).fill(.25);
 g.setAttribute('color',new T.BufferAttribute(ticks,3));
 weatherVeilleRock(T,g,{protectedGround:x=>x<=0});
 assert.deepEqual(Array.from(g.attributes.position.array),before);
 for(let i=0;i<g.attributes.position.count;i++){
  const same=g.attributes.color.getX(i)===.25;
  if(g.attributes.position.getX(i)<=0)assert.ok(same);else assert.ok(!same);
 }
});
test('both rendering backends use the slate atlas, and all three terrain meshes receive the grade',async()=>{
 const geo=createGeologicalSurface(T,20,{compact:true}),m=geo.bind(new T.MeshStandardNodeMaterial());
 assert.equal(m.userData.pwGeology.atlas,128);assert.ok(m.colorNode&&m.roughnessNode&&m.normalNode);
 const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};
 m.onBeforeCompile(shader,null);
 assert.match(shader.fragmentShader,/stoneAmp=0\.310/);
 assert.equal(shader.uniforms.pwStoneAtlas.value,geo.texture);
 const s=readFileSync(new URL('../dist/m20-art.js',import.meta.url),'utf8');
 assert.match(s,/weatherVeilleRock\(T,terrain,\{protectedGround:L.inside\}\)/);
 assert.match(s,/weatherVeilleRock\(T,rGeom\)/);
 assert.match(s,/weatherVeilleRock\(T,horizonShape,\{far:true\}\)/);
 await geo.ready;geo.dispose();m.dispose();
});
