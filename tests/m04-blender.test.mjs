import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {createM04BisArt} from '../dist/m04bis-art.js';
import {janusObjects} from '../dist/m04-blender.js';
import {buildCollisions, QUAY_CASES, SEQUENCES} from '../dist/m04bis-layout.js';
import {clipWalkAxis, shotIntersection, solidCollider} from '../dist/world-collision.js';

const obstacles=buildCollisions();
const sections={
 quai:['train','guard-post','quay-med-trolley','quay-breakers'],
 sas:['scanner','sas-frame-post'],
 cour:['transformer','tank','coolant-feeder'],
 hangar:['rack','suspended-survey-drone'],
 atelier:['servers','server-aisle'],
 'relais-est':['relay-transformer'],
 maintenance:['north-coolant-main'],
 anneau:['coolant','ring-liquid-exchanger'],
 portique:['gantry-frame-post'],
 archive:['archive-seat','archive-vault','archive-power','archive-spares']
};

// Use the shipping decoder. Headless Node has no DOM image decoder, so only
// the image pixels are stubbed. All accessor streams are decoded from disk.
async function decode(url){
 const bytes=readFileSync(new URL(url,import.meta.url));
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .register(()=>({name:'nodeImage',loadTexture:async()=>new T.Texture()}));
 const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 gltf.scene.updateMatrixWorld(true);
 return gltf;
}

test('JANUS Blender equipment occupies its authored volume in every playable section',async()=>{
 assert.deepEqual(new Set(Object.keys(sections)),new Set(SEQUENCES.map(s=>s.id)));
 for(const kind of janusObjects)assert.ok(Object.values(sections).flat().includes(kind),kind);
 for(const [zone,kinds] of Object.entries(sections)){
  const {scene,parser}=await decode('../dist/assets/m04bis/blender/'+zone+'.glb');
  assert.ok(parser.json.extensionsRequired.includes('EXT_meshopt_compression'),zone);
  const anchors=obstacles.filter(o=>kinds.includes(o.kind));
  for(const kind of kinds)assert.ok(anchors.some(o=>o.kind===kind),kind);
  if(zone==='sas'){
   for(const side of [-1,1]){
    const scanner=anchors.find(o=>o.kind==='scanner'&&Math.sign(o.x)===side);
    const partition=obstacles.find(o=>o.kind==='sas-service-partition'&&Math.sign(o.x)===side);
    assert.ok(Math.abs(scanner.x)+scanner.hx<Math.abs(partition.x)-partition.hx);
    const ray=new T.Raycaster(new T.Vector3(0,1.748,scanner.z),new T.Vector3(side,0,0));
    const sensor=ray.intersectObject(scene,true)[0];
    assert.ok(Math.abs(sensor.distance-(Math.abs(scanner.x)-scanner.hx))<.025,'scanner face aligned with collision');
   }
  }
  const bounds=anchors.map(()=>new T.Box3());
  const v=new T.Vector3();
  scene.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const {position,normal,uv}=mesh.geometry.attributes;
   assert.equal(normal.count,position.count,zone);
   assert.equal(uv.count,position.count,zone);
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
    for(let j=0;j<anchors.length;j++){
     const a=anchors[j];
     if(Math.abs(v.x-a.x)<=a.hx+.03&&Math.abs(v.z-a.z)<=a.hz+.03&&
        v.y>=a.y-.03&&v.y<=a.y+a.height+.03)bounds[j].expandByPoint(v);
    }
   }
  });
  for(const [i,a] of anchors.entries()){
   const size=bounds[i].getSize(v);
   const fit=Math.min(size.x/(2*a.hx),size.y/a.height,size.z/(2*a.hz));
   assert.ok(fit>.65,zone+' '+a.kind+' at '+a.x+','+a.z+' has coverage '+fit);
  }
 }
});

function checkCases(meshes){
 const cases=obstacles.filter(o=>o.kind==='sealed-case');
 assert.equal(cases.length,11);
 assert.deepEqual(cases.map(o=>[o.x,o.z]),QUAY_CASES);
 for(const c of cases){
  const {x,z,height}=c;
  assert.ok(solidCollider(c));
  const top=new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0),0,.5)
   .intersectObjects(meshes,false)[0];
  assert.ok(top&&Math.abs(top.point.y-height)<.015,'missing lid at '+[x,z]);
  assert.equal(clipWalkAxis(x-1,x+1,z,true,.25,c),x-(c.hx+.25));
  const hit=y=>shotIntersection({x,y,z:z-1},{x,y,z:z+1},c);
  assert.ok(Math.abs(hit(height*.5)-(1-c.hz)/2)<1e-6);
  assert.equal(hit(height+.05),null);
 }
}

test('both Blender shells bind every material batch exactly once and match the 11 physical cases',async t=>{
 // Request the production path, using file IO in place of HTTP.
 const old=globalThis.window;
 globalThis.window={};
 t.after(()=>{if(old===undefined)delete globalThis.window;else globalThis.window=old;});
 t.mock.method(T.TextureLoader.prototype,'load',(url,done)=>{
  const tex=new T.Texture();
  queueMicrotask(()=>done?.(tex));
  return tex;
 });
 const batches=new Map();
 t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
  const model=await decode('../dist/'+url);
  if(url.includes('station-')){
   const meshes=[];
   model.scene.traverse(n=>{if(n.isMesh)meshes.push(n);});
   const ids=meshes.map(n=>n.material.name);
   assert.deepEqual(new Set(ids),new Set(ids.map((_,i)=>'J'+i)));
   batches.set(url.includes('mobile'),meshes);
  }
  return model;
 });
 for(const compact of [false,true]){
  const scene=new T.Scene();
  const art=createM04BisArt(T,scene,{compact});
  art.build(obstacles);
  await art.ready;
  scene.updateMatrixWorld(true);
  const meshes=batches.get(compact);
  assert.ok(meshes?.length>0);
  for(const mesh of meshes){
   assert.ok(scene.getObjectById(mesh.id));
   assert.equal(mesh.geometry.attributes.color.count,mesh.geometry.attributes.position.count);
  }
  checkCases(meshes);
 }
 const hd=batches.get(false),mobile=batches.get(true);
 assert.equal(hd.length,mobile.length);
 const triangles=list=>list.reduce((n,m)=>n+m.geometry.index.count/3,0);
 assert.ok(triangles(mobile)<triangles(hd));
});
