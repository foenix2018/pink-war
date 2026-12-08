import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {m01LightingRoom,m01LocalScore} from '../dist/m01-lighting-plan.js';
import {isM01CopyRack,isM01RegisterStack,m01CopyRackContact,M01_COPY_RACK_LIGHT,streamM01CopyRacks,streamM01RegisterStacks} from '../dist/m01-blender-archives-copies.js';

const props=extensionObstacles().filter(isM01CopyRack);
const data=readFileSync(new URL('../dist/assets/m01-workshop/archives-copies.glb.gz',import.meta.url));
const raw=gunzipSync(data);
const load=async()=> (await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;

test('one rack model fits each original collision footprint',async()=>{
 const rack=(await load()).getObjectByName('ArchiveRack');
 const b=new T.Box3().setFromObject(rack);
 assert.equal(props.length,11);
 for(const o of props){
  const bb=b.clone().applyMatrix4(new T.Matrix4().makeRotationY(o.yaw));
  assert.ok(bb.max.x<=o.hx+.001&&bb.min.x>=-o.hx-.001&&bb.max.y<=o.height+.001&&bb.min.y>=-.005&&bb.max.z<=o.hz+.001&&bb.min.z>=-o.hz-.001,JSON.stringify(bb));
 }
 assert.ok(data.byteLength<14500);
 assert.ok(props.every(o=>m01CopyRackContact(o)[0].hx<o.hx));
});

test('one request and four shared instanced meshes; a bad pack leaves all eleven fallback models visible',async()=>{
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
  assert.ok(kit.stats().triangles<=11000);
  for(const mesh of batch.children){
   assert.ok(mesh.isInstancedMesh&&mesh.count===11&&mesh.geometry.hasAttribute('color'));
   assert.equal(mesh.castShadow,false);
   for(let i=0;i<props.length;i++){mesh.getMatrixAt(i,matrix);center.setFromMatrixPosition(matrix);assert.ok(Math.abs(center.x-props[i].x)<.001);}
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

test('both backup wings face the open central aisle, and four register carts preserve side aisles',async()=>{
 const wings=props.filter(o=>o.yaw);
 assert.equal(wings.length,4);
 for(const o of wings){
  const front=new T.Vector3(0,0,-1).applyAxisAngle(new T.Vector3(0,1,0),o.yaw);
  assert.equal(Math.sign(front.x),Math.sign(-10-o.x));
  assert.ok(o.x+o.hx<-11.5||o.x-o.hx>-8.5);
 }
 const shelves=extensionObstacles().filter(isM01RegisterStack);
 assert.equal(shelves.length,4);
 for(let i=1;i<shelves.length;i++)assert.ok(shelves[i].x-shelves[i-1].x-.8>=2.39);
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m01-workshop/archives-registres.glb.gz',import.meta.url)));
 const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
 const registry=(await load()).getObjectByName('RegistryStack'),b=new T.Box3().setFromObject(registry);
 assert.ok(b.max.x<=.4&&b.min.x>=-.4&&b.max.y<=2.6&&b.min.y>=0&&b.max.z<=4.5&&b.min.z>=-4.5,JSON.stringify(b));
 const world=new T.Scene(),root=new T.Group();world.add(root);
 const slots=shelves.map(o=>{const fallback=new T.Group();root.add(fallback);return {o,fallback};});
 const local=streamM01RegisterStacks(T,root,slots,{low:true,load});
 local.update(shelves[0]);await new Promise(r=>setImmediate(r));
 assert.equal(local.stats().state,'ready');
 assert.equal(local.stats().meshes,3);
 assert.ok(local.stats().triangles<9200);
 assert.ok(slots.every(({fallback})=>!fallback.visible));
});

test('two useful preparation benches flank the herbarium approach and preserve the document',async()=>{
 const {streamM01Herbarium}=await import('../dist/m01-blender-archives-copies.js');
 const benches=extensionObstacles().filter(o=>o.kind==='herbarium-prep');
 assert.equal(benches.length,2);
 assert.ok(benches[1].x-benches[1].hx-(benches[0].x+benches[0].hx)>5);
 const doc=INTERACTIONS.find(i=>i.id==='doc-herbier');
 assert.deepEqual([doc.x,doc.z,doc.log],[-8,-91,'herbier']);
 const file=new URL('../dist/assets/m01-workshop/archives-herbiers.glb.gz',import.meta.url),raw=gunzipSync(readFileSync(file));
 const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
 const model=(await load()).getObjectByName('HerbariumBench'),b=new T.Box3().setFromObject(model);
 assert.ok(b.max.x<=1.041&&b.min.x>=-1.041&&b.max.y<=1.18&&b.min.y>=0&&b.max.z<=.50&&b.min.z>=-.50,JSON.stringify(b));
 const world=new T.Scene(),root=new T.Group();world.add(root);
 const slots=benches.map(o=>{const fallback=new T.Group();root.add(fallback);return {o,fallback};});
 const kit=streamM01Herbarium(T,root,slots,{low:true,load});
 kit.update(benches[0]);await new Promise(r=>setImmediate(r));
 assert.equal(kit.stats().state,'ready');
 assert.equal(kit.stats().meshes,3);
 assert.ok(kit.stats().triangles<=1400);
 assert.ok(slots.every(({fallback})=>!fallback.visible));
});
