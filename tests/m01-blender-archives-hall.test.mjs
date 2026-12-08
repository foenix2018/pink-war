import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {m01LightingRoom,m01LocalScore} from '../dist/m01-lighting-plan.js';
import {M01_HALL_MODELS,M01_ARCHIVES_DESK_LAMP,m01HallContact,streamM01ArchivesHall} from '../dist/m01-blender-archives-hall.js';
const gzip=readFileSync(new URL('../dist/assets/m01-workshop/archives-hall.glb.gz',import.meta.url));
const raw=gunzipSync(gzip);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const props=extensionObstacles().filter(o=>Object.hasOwn(M01_HALL_MODELS,o.kind));
test('both export meshes fit the hall footprints; the counter keeps the original stone-top height',async()=>{
 const model=(await load()).scene;
 let tris=0,draws=0;
 assert.equal(props.length,2);
 for(const o of props){
  const node=model.getObjectByName(M01_HALL_MODELS[o.kind]),b=new T.Box3().setFromObject(node);
  assert.ok(b.max.x<=o.hx+.001&&b.min.x>=-o.hx-.001&&b.max.y<=o.height+(o.kind==='reception'?.08:0)&&b.min.y>=-.005&&b.max.z<=o.hz+.001&&b.min.z>=-o.hz-.001,JSON.stringify(b));
  node.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.hasAttribute('color'));draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 }
 assert.ok(tris<=850&&draws===6&&gzip.byteLength<=13000);
});
test('both models load once, and transparent glass needs no depth writes or extra pass',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const slots=props.map(o=>{const fallback=new T.Group();fallback.add(new T.Mesh(new T.BoxGeometry()));root.add(fallback);return {o,fallback};});
  let num=0;
  const kit=streamM01ArchivesHall(root,slots,{low:true,load:async()=>{num++;if(!success)throw Error('offline');return (await load()).scene;}});
  kit.update({x:-10,z:-10});assert.equal(num,0);
  for(let i=0;i<5;i++){kit.update(props[0]);await new Promise(r=>setImmediate(r));}
  assert.equal(num,1);assert.equal(kit.stats().state,success?'ready':'fallback');
  for(const {fallback} of slots)assert.equal(fallback.visible,!success);
  if(success){
   let count=0;
   root.traverse(m=>{if(m.isMesh&&m.material.name==='Vitrage'){count++;assert.equal(m.material.depthWrite,false);assert.equal(m.material.transparent,true);assert.equal(m.material.forceSinglePass,true);assert.equal(m.castShadow,false);}});
   assert.equal(count,1);
  }
 }
});
test('desk light stays inside the hall, with cabinet contact and visitor access unchanged',()=>{
 const eye={x:7.53,y:1.75,z:-73.43},room=m01LightingRoom(eye.x,eye.y,eye.z);
 assert.ok(Number.isFinite(m01LocalScore(M01_ARCHIVES_DESK_LAMP,room,eye)));
 assert.equal(m01LocalScore(M01_ARCHIVES_DESK_LAMP,{id:'galerie'},eye),Infinity);
 const doc=INTERACTIONS.find(x=>x.id==='doc-visiteurs');
 assert.equal(doc.x,6);assert.equal(doc.z,-76);
 for(const o of props)assert.ok(m01HallContact(o).every(c=>c.hx<o.hx&&c.hz<o.hz));
});
