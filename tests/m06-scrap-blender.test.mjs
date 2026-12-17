import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {loadScrapYard} from '../dist/m06-scrap-blender.js';
import {buildCollisions,INTERACTIONS,DRESSING} from '../dist/m06-layout.js';

const root=new URL('../',import.meta.url),file=path=>readFileSync(new URL(path,root));
const source=JSON.parse(file('tools/blender/m06_scrap_layout.json')),encoded=file('dist/assets/m06/models/scrap-yard.glb.gz');
const data=gunzipSync(encoded),gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
test('Blender covers all yard footprints in the authored sector without carrying duplicate textures',()=>{
 assert.match(gltf.asset.generator,/Blender/);
 assert.equal(gltf.nodes.length,10);
 assert.deepEqual(gltf.nodes.map(n=>n.name),['Ground','Fences','Mounds west','Mounds east','Press','Key stand','Key item','Shelter','Props west','Props east']);
 assert.equal(source.masses.length,8);assert.equal(source.props.length,DRESSING.filter(o=>o.x<-30&&o.z>=30&&o.z<=96).length);
 assert.equal(source.shelter.walls.length,7);
 assert.deepEqual([source.key.x,source.key.z],INTERACTIONS.filter(o=>o.id==='cle').map(o=>[o.x,o.z])[0]);
 assert.ok(encoded.length<470_000);assert.equal(gltf.images,undefined);
 const count=gltf.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0);
 assert.ok(count>22000&&count<50000,count);
 for(const x of [-47.6,-40,-32]){
  assert.ok(!buildCollisions().some(o=>o.height>0&&o.y<.5&&Math.abs(o.x-x)<o.hx+.29&&Math.abs(o.z-84)<o.hz+.29));
 }
});

test('exterior detail reuses nine sector nodes and the independent key; vehicle glass and paint are separate',()=>{
 const materials=gltf.materials.map(m=>m.name);
 for(const role of ['scrapGlass','rubberSalvage','scrapRed','scrapGrey'])assert.ok(materials.includes(role),role);
 const fixtures=file('dist/m06-art.js').toString();
 assert.match(fixtures,/if\(s.modeled\)continue/);
 assert.match(fixtures,/if\(!\(d<784\)\)continue/);
 const lights=[[1,4,10,17],[2,9,-2,22],[6,3,-4,12],[0,9,24,17]];
 for(let x=-35;x<40;x++) {
  const score=([a,b,c,i])=>Math.hypot(a-x,b-1,c)/Math.sqrt(i/10);
  const squared=([a,b,c,i])=>((a-x)**2+(b-1)**2+c*c)*10/i;
  assert.deepEqual(lights.filter(s=>score(s)<28).sort((a,b)=>score(a)-score(b)),lights.filter(s=>squared(s)<784).sort((a,b)=>squared(a)-squared(b)));
 }
});

test('the shipping loader maps textures and keeps the key independently collectible',async()=>{
 const M=new Proxy({},{get:(base,key)=>base[key]??=(new T.MeshStandardMaterial({name:key}))});
 const result=await loadScrapYard(T,{M,fenceMap:new T.Texture(),low:true,fetchImpl:async()=>new Response(encoded)});
 assert.ok(result.sourceMeshes<80);assert.ok(result.meshes<53);
 assert.ok(result.triangles<50000);
 assert.equal(result.key.children.length,3);
 const box=new T.Box3().setFromObject(result.key);
 assert.ok(Math.abs((box.min.x+box.max.x)/2+56)<.01);
 assert.ok(Math.abs((box.min.z+box.max.z)/2-58.6)<.01);
 result.key.visible=false;
 assert.equal(result.scene.visible,true);
});
