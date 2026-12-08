import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';
import {m01LocalScore} from '../dist/m01-lighting-plan.js';
import {M01_DRILL_YARD_MESH,M01_DRILL_YARD_LIGHT,m01DrillYardLightRoom,m01DrillYardFootprints,streamM01DrillYard} from '../dist/m01-blender-drill-yard.js';
const gzip=readFileSync(new URL('../dist/assets/m01-workshop/drill-yard.glb.gz',import.meta.url));
const raw=gunzipSync(gzip);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const props=extensionObstacles().filter(o=>Object.hasOwn(M01_DRILL_YARD_MESH,o.kind));
test('the exported buildings fit the existing navigation and collision footprints',async()=>{
 const model=(await load()).scene;
 let tris=0,draws=0;
 assert.equal(props.length,2);
 for(const o of props){
  const node=model.getObjectByName(M01_DRILL_YARD_MESH[o.kind]),b=new T.Box3().setFromObject(node);
  assert.ok(b.max.x<=o.hx&&b.min.x>=-o.hx&&b.max.y<=o.height&&b.min.y>=-.005&&b.max.z<=o.hz&&b.min.z>=-o.hz,JSON.stringify(b));
  node.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.hasAttribute('color'));draws++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 }
 assert.ok(tris<=2000&&draws===6&&gzip.byteLength<=30000);
});
test('both exterior objects swap together and preserve the original fallback when a request fails',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const slots=props.map(o=>{const fallback=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry());fallback.add(mesh);root.add(fallback);return {o,fallback};});
  let num=0;
  const kit=streamM01DrillYard(root,slots,{low:true,load:async()=>{num++;if(!success)throw Error('offline');return (await load()).scene;}});
  kit.update({x:-10,z:-10});assert.equal(num,0);
  for(let i=0;i<5;i++){kit.update(props[0]);await new Promise(r=>setImmediate(r));}
  assert.equal(num,1);assert.equal(kit.stats().state,success?'ready':'fallback');
  assert.equal(kit.stats().fallbackTriangles,24);
  for(const {fallback} of slots)assert.equal(fallback.visible,!success);
  if(success)root.traverse(m=>{if(m.isMesh&&m.name.startsWith('Caserne 07')){assert.ok(m.receiveShadow);assert.equal(m.castShadow,false);}});
 }
});
test('the shared night light is bounded to the courtyard and contact marks do not extend into traffic',()=>{
 const eye={x:-88.6,y:1.75,z:31.2};
 assert.ok(Number.isFinite(m01LocalScore(M01_DRILL_YARD_LIGHT,m01DrillYardLightRoom(eye,null),eye)));
 for(const p of [{...eye,z:27.9},{...eye,z:44},{...eye,y:4}]){
  assert.equal(m01LocalScore(M01_DRILL_YARD_LIGHT,m01DrillYardLightRoom(p,null),p),Infinity);
 }
 assert.equal(m01DrillYardLightRoom(eye,{id:'couloir'}).id,'couloir');
 for(const o of props)assert.ok(m01DrillYardFootprints(o).every(c=>Math.abs(c.x-o.x)+c.hx<=o.hx&&Math.abs(c.z-o.z)+c.hz<=o.hz));
});
