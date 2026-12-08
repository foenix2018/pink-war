import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {m01LightingRoom,m01LocalScore} from '../dist/m01-lighting-plan.js';
import {M01_CURATOR_LAMP,m01BivouacModel,m01BivouacContact,streamM01Bivouac} from '../dist/m01-blender-archives-bivouac.js';
const gzip=readFileSync(new URL('../dist/assets/m01-workshop/archives-bivouac.glb.gz',import.meta.url));
const raw=gunzipSync(gzip),load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const props=extensionObstacles().filter(m01BivouacModel);
test('three room-specific objects fit their authored footprints and rendering budget',async()=>{
 const model=(await load()).scene;
 assert.equal(props.length,3);
 assert.equal(m01BivouacModel({kind:'desk',x:0,z:0}),null);
 let tris=0,draws=0;
 for(const o of props){
  const node=model.getObjectByName(m01BivouacModel(o)),b=new T.Box3().setFromObject(node);
  assert.ok(b.max.x<=o.hx+.001&&b.min.x>=-o.hx-.001&&b.max.y<=o.height+.001&&b.min.y>=-.005&&b.max.z<=o.hz+.001&&b.min.z>=-o.hz-.001,JSON.stringify(b));
  if(o.kind==='desk')assert.ok(Math.abs(b.max.y-o.height)<.001,'map and lamp must remain on the worktop');
  node.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.hasAttribute('color'));draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 }
 assert.ok(tris<=2350&&draws<=9&&gzip.byteLength<=33000);
});
test('lazy bundle activates once and missing or incomplete responses never remove the fallback',async()=>{
 for(const mode of ['ok','offline','partial']){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const slots=props.map(o=>{const fallback=new T.Group();fallback.add(new T.Mesh(new T.BoxGeometry()));root.add(fallback);return {o,fallback};});
  let requests=0;
  const kit=streamM01Bivouac(root,slots,{low:true,load:async()=>{
   requests++;
   if(mode==='offline')throw Error('offline');
   const {scene}=await load();
   if(mode==='partial')scene.getObjectByName('Stove').removeFromParent();
   return scene;
  }});
  kit.update({x:-24,z:44});await new Promise(r=>setImmediate(r));assert.equal(requests,0);
  for(let i=0;i<5;i++){kit.update(props[0]);await new Promise(r=>setImmediate(r));}
  assert.equal(requests,1);assert.equal(kit.stats().state,mode==='ok'?'ready':'fallback');
  for(const {fallback} of slots)assert.equal(fallback.visible,mode!=='ok');
 }
});
test('lantern remains in the curator room, contact shadows stay local, and the bivouac interaction is unchanged',()=>{
 const eye={x:-25.8,y:1.75,z:-71.7},room=m01LightingRoom(eye.x,eye.y,eye.z);
 assert.equal(room.id,'bureau');
 assert.ok(Number.isFinite(m01LocalScore(M01_CURATOR_LAMP,room,eye)));
 assert.equal(m01LocalScore(M01_CURATOR_LAMP,{id:'galerie'},eye),Infinity);
 assert.equal(m01BivouacContact(props.find(o=>o.kind==='desk')).length,2);
 const act=INTERACTIONS.find(x=>x.id==='bivouac');
 assert.deepEqual([act.x,act.z,act.log],[-24.6,-72.4,'bivouac']);
});
