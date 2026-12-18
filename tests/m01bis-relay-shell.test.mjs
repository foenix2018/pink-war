import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {attachRelayShell} from '../dist/m01bis-relay-shell.js';
import {attachViaductJunction} from '../dist/m01bis-viaduct-junction.js';
import {attachRelayCables,RELAY_CABLES,RELAY_CABLE_TAG} from '../dist/m01bis-relay-cables.js';
import {createStationRange} from '../dist/m01bis-relay-range.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const url=name=>new URL('../dist/assets/m01bis/'+name,import.meta.url);
const root=async()=>{
 const b=read(url('carrefour-viaduc.glb'));return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
};
const serve=u=>Promise.resolve(new Response(read(u)));
const signature=world=>{
 const out=[];world.traverse(o=>{if(o.isMesh&&/^Sas08_/.test(o.parent.name))out.push(o.geometry.index);});return out;
};
for(const low of [false,true])test('coque sur emprise, garde-corps et sas préservés, trois cordons accessibles',async()=>{
 const world=await root(),gate=signature(world);
 if(!low)assert.ok(await attachViaductJunction(T,world,{loader,fetchImpl:serve}));
 const system=attachRelayCables(T,world,{low});
 const result=await attachRelayShell(T,world,{loader,fetchImpl:serve,low});
 assert.ok(result);
 assert.ok(result.removed>5300,result);
 assert.ok(result.added<result.removed,result);
 assert.deepEqual(signature(world),gate);
 const b=new T.Box3().setFromObject(result.root,true);
 assert.ok(b.min.x>70.88&&b.max.x<77.92&&b.min.z>-89.5&&b.max.z<-82.74,b);
 assert.ok(b.min.y>=0&&b.min.y<.03&&b.max.y>12&&b.max.y<12.5,b);
 assert.equal(result.root.children.length,3);
 assert.ok(result.root.children.every(o=>o.material.vertexColors&&o.receiveShadow&&!o.castShadow));
 const trace=createStationRange(T,()=>[world]);
 for(const [j,ps] of RELAY_CABLES.entries()){
  const a=new T.Vector3(...ps[0]),end=new T.Vector3(...ps[1]);
  const start=new T.Vector3(...[[65.55,1.68,-90.32],[65.55,1.68,-90.32],[74.1,1.68,-94.96]][j]);
  const goal=a.lerp(end,.67),d=goal.clone().sub(start).normalize();
  const hit=trace.sightOnTagHit(start,d,RELAY_CABLE_TAG,system.root);
  assert.equal(hit?.channel,j,JSON.stringify({j,hit}));
 }
});
test('le relais d’origine reste intact si l’habillage facultatif ne charge pas',async()=>{
 const world=await root(),idx=new Map();world.traverse(o=>{if(o.isMesh)idx.set(o,o.geometry.index);});
 await assert.rejects(attachRelayShell(T,world,{loader,fetchImpl:async()=>new Response('',{status:404})}));
 for(const [o,index] of idx){assert.equal(o.geometry.index,index);assert.ok(o.visible);}
});
