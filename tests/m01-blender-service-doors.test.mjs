import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {createIndustrialDoor} from '../dist/industrial-door.js';
import {extensionObstacles,DOORS} from '../dist/m01-extension-layout.js';
import {M01_SERVICE_DOORS,streamM01ServiceDoors} from '../dist/m01-blender-service-doors.js';

const asset=readFileSync(new URL('../dist/assets/m01-workshop/service-doors.glb.gz',import.meta.url));
const raw=gunzipSync(asset);
const read=()=>new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'').then(x=>x.scene);
const settle=async job=>{
 for(let i=0;i<30&&job.stats()==='loading';i++)await new Promise(r=>setTimeout(r,10));
 return job.stats();
};
const make=()=>{
 const root=new T.Group();
 return DOORS.filter(d=>M01_SERVICE_DOORS.includes(d.id)).map(d=>{
  const model=createIndustrialDoor(T,root,d,{low:true});
  if(d.id==='technique')model.root.rotation.y=-Math.PI/2;
  return {d,model,surround:[new T.Group()]};
 });
};

test('reusable Blender kit preserves the full-height openings and has a small bounded cost',async()=>{
 assert.ok(asset.length<26000);
 const scene=await read();
 const bb=n=>new T.Box3().setFromObject(scene.getObjectByName(n));
 const frame=bb('Frame'),leaf=bb('Leaf'),canopy=bb('Canopy');
 assert.ok(frame.min.y>=0&&frame.max.y<2.66);
 assert.ok(leaf.min.x>=-1.5&&leaf.max.x<=1.5&&leaf.min.y>=-1.2&&leaf.max.y<=1.2);
 assert.ok(canopy.min.z<-.70&&canopy.max.z<-.10&&canopy.min.y>=2.4);
 const sections=extensionObstacles().filter(o=>o.kind==='caserne-door-lintel');
 assert.equal(sections.length,3);
 for(const d of DOORS.filter(d=>M01_SERVICE_DOORS.includes(d.id))){
  const s=sections.find(o=>o.doorway===d.id);
  const alongX=d.axis==='x';
  assert.deepEqual([s.x,s.z,s.y],[alongX?d.centre:d.fixed,alongX?d.fixed:d.centre,d.height]);
  assert.equal(alongX?s.hx:s.hz,d.width/2);
  assert.ok(Math.abs((alongX?s.hz:s.hx)-.15)<1e-8);
  assert.equal(s.height+s.y,d.id==='remise'?7.6:3.4);
 }
});

test('one lazy download swaps only art, preserving both original animations and the clearance at full opening',async()=>{
 const entries=make();let count=0;
 const job=streamM01ServiceDoors(entries,{low:true,load:()=>{count++;return read();}});
 job.update({x:0,z:0});assert.equal(job.stats(),'idle');
 job.update({x:-82,z:40});job.update({x:-82,z:41});
 assert.equal(await settle(job),'ready');assert.equal(count,1);
 for(const {model,d} of entries){
  model.update(0);model.root.updateWorldMatrix(true,true);assert.ok(model.root.getObjectByName('Frame'));
  assert.equal(!!model.root.getObjectByName('Canopy'),d.id==='service');
  assert.ok(model.root.getObjectByName('Ferme-porte / bras articulés'));
  const leaf=model.root.getObjectByName('Leaf'),start=new T.Box3().setFromObject(leaf);
  const alongX=d.axis==='x',span=alongX?'x':'z';
  assert.ok(start.min[span]<d.centre-1.45&&start.max[span]>d.centre+1.45);
  model.update(1);model.root.updateWorldMatrix(true,true);const end=new T.Box3().setFromObject(leaf);
  if(alongX)assert.ok(end.max.x<d.centre-1.40&&end.max.z>d.fixed+2.9);
  else assert.ok(end.max.z<d.centre-1.40&&end.max.x<d.fixed+.12&&end.min.x<d.fixed-2.9);
  assert.equal(leaf.parent,model.leaves[0].root);
  assert.ok(model.root.getObjectByName('Poignée / déverrouillage'));
 }
});

test('a failed download leaves the existing doors and their fixed hardware working',async()=>{
 const entries=make(),job=streamM01ServiceDoors(entries,{load:()=>Promise.reject(Error('offline'))});
 job.update({x:-82,z:41});assert.equal(await settle(job),'fallback');
 for(const {model} of entries){
  assert.ok(!model.root.getObjectByName('Frame'));
  assert.ok(model.root.getObjectByName('Motorisation / poulie'));
  model.update(1);
  assert.equal(model.leaves[0].pivot.rotation.y,-Math.PI/2);
 }
});

test('original PBR scans are reused without new textures in the Blender file',async()=>{
 const entries=make(),map=new T.Texture(),normalMap=new T.Texture();
 const job=streamM01ServiceDoors(entries,{finishes:{paint:{map,normalMap}},load:read});
 job.update({x:-82,z:41});assert.equal(await settle(job),'ready');
 const leaf=entries[0].model.root.getObjectByName('Leaf'),paints=[];
 leaf.traverse(o=>{if(o.isMesh&&/ardoise/.test(o.material.name)){
  assert.ok(o.geometry.hasAttribute('uv'));
  paints.push(o.material);
 }});
 assert.ok(paints.length>=2);
 for(const material of paints){assert.equal(material.map,map);assert.equal(material.normalMap,normalMap);}
});
