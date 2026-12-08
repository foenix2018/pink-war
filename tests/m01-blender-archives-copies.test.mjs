import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {m01LightingRoom,m01LocalScore} from '../dist/m01-lighting-plan.js';
import {isM01CopyRack,m01CopyRackContact,M01_COPY_RACK_LIGHT,streamM01CopyRacks} from '../dist/m01-blender-archives-copies.js';

const props=extensionObstacles().filter(isM01CopyRack);
const data=readFileSync(new URL('../dist/assets/m01-workshop/archives-copies.glb.gz',import.meta.url));
const raw=gunzipSync(data);
const load=async()=> (await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;

test('one rack model fits each original collision footprint',async()=>{
 const rack=(await load()).getObjectByName('ArchiveRack');
 const b=new T.Box3().setFromObject(rack);
 assert.equal(props.length,3);
 for(const o of props)assert.ok(b.max.x<=o.hx+.001&&b.min.x>=-o.hx-.001&&b.max.y<=o.height+.001&&b.min.y>=-.005&&b.max.z<=o.hz+.001&&b.min.z>=-o.hz-.001,JSON.stringify(b));
 assert.ok(data.byteLength<14500);
 assert.ok(props.every(o=>m01CopyRackContact(o)[0].hx<o.hx));
});

test('one request and four shared instanced meshes; a bad pack leaves all three fallback models visible',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const slots=props.map(o=>{const fallback=new T.Group();fallback.add(new T.Mesh(new T.BoxGeometry()));root.add(fallback);return {o,fallback};});
  let calls=0;
  const kit=streamM01CopyRacks(T,root,slots,{low:true,load:async()=>{calls++;if(!success)throw Error('offline');return load();}});
  kit.update({x:-10,z:52});await new Promise(r=>setImmediate(r));assert.equal(calls,0);
  for(let i=0;i<5;i++){kit.update(props[0]);await new Promise(r=>setImmediate(r));}
  assert.equal(calls,1);assert.equal(kit.stats().state,success?'ready':'fallback');
  for(const {fallback} of slots)assert.equal(fallback.visible,!success);
  if(!success)continue;
  const batch=root.children.at(-1),matrix=new T.Matrix4(),center=new T.Vector3();
  assert.equal(batch.children.length,4);
  assert.ok(kit.stats().triangles<=3300);
  for(const mesh of batch.children){
   assert.ok(mesh.isInstancedMesh&&mesh.count===3&&mesh.geometry.hasAttribute('color'));
   assert.equal(mesh.castShadow,false);
   for(let i=0;i<3;i++){mesh.getMatrixAt(i,matrix);center.setFromMatrixPosition(matrix);assert.ok(Math.abs(center.x-props[i].x)<.001);}
  }
 }
});

test('a mounted practical stays in the server room, and the objective remains with VEILLE-4',()=>{
 const eye={x:-9,y:1.75,z:-72},room=m01LightingRoom(eye.x,eye.y,eye.z);
 assert.equal(room.id,'serveur');
 assert.ok(Number.isFinite(m01LocalScore(M01_COPY_RACK_LIGHT,room,eye)));
 assert.equal(m01LocalScore(M01_COPY_RACK_LIGHT,{id:'galerie'},eye),Infinity);
 const objective=INTERACTIONS.find(x=>x.id==='copie');
 assert.deepEqual([objective.x,objective.z],[-18.4,-83.4]);
});
