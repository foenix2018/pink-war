import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {RESEARCH_POD_ASSET,createM14ResearchPods} from '../dist/m14-research-pods.js';

const mats=()=>({dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()});
const payload=Uint8Array.from(await readFile(RESEARCH_POD_ASSET)).buffer;
const fetchImpl=async()=>({ok:true,arrayBuffer:async()=>payload});

test('each Blender pod fits its original collision envelope and keeps its interior visible',async()=>{
 const pods=L.PROPS.filter(p=>p.material==='pod');
 assert.equal(pods.length,4);
 for(const p of pods){
  const scene=new T.Group(),art=createM14ResearchPods(T,scene,mats(),[p],{fetchImpl});
  assert.equal(await art.ready,true);
  const a=art.stats(),b=new T.Box3().setFromObject(scene.children[0].children.filter(m=>m.name.endsWith('slate'))[0]);
  assert.ok(a.bytes<35000&&a.triangles<3000);
  assert.ok(b.min.x>=p.x-p.w/2&&b.max.x<=p.x+p.w/2&&b.min.z>=p.z-p.d/2&&b.max.z<=p.z+p.d/2);
  assert.ok(b.min.y>=p.y&&b.max.y<=p.y+p.h);
  const glass=scene.children[0].children.find(m=>m.name.endsWith('glass'));
  assert.ok(glass.material.transparent&&!glass.material.depthWrite&&glass.material.opacity<.25);
  art.dispose();assert.equal(scene.children.length,0);
 }
});

test('all four neural pods share opaque geometry, keep separate windows, and follow scan state',async()=>{
 const scene=new T.Group(),art=createM14ResearchPods(T,scene,mats(),L.PROPS,{fetchImpl});
 assert.equal(await art.ready,true);assert.equal(art.stats().pods,4);assert.equal(art.stats().batches,9);
 assert.equal(art.stats().state,'waiting');
 art.setState(false,true);assert.equal(art.stats().state,'scanning');
 art.setState(true,false);assert.equal(art.stats().state,'recorded');
 const meshes=scene.children[0].children;
 const window=meshes.filter(m=>m.name.endsWith('/ glass'));
 assert.equal(window.length,4);assert.ok(window.every(m=>m.geometry===window[0].geometry));
 assert.equal(meshes.find(m=>m.name.endsWith('/ lit')).material.color.getHex(),0x9be5bf);
 assert.ok(!meshes.some(m=>m.isLight));
 art.dispose();
});

test('a failed asset download retains a visible lightweight fallback',async()=>{
 const scene=new T.Group(),art=createM14ResearchPods(T,scene,mats(),L.PROPS,{fetchImpl:async()=>({ok:false})});
 assert.equal(await art.ready,false);
 assert.equal(art.stats().mode,'native');assert.ok(art.stats().batches>0);
 art.dispose();assert.equal(scene.children.length,0);
});
