import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {DOORS,INTERACTIONS,LIFT_START,extensionObstacles} from '../dist/m02-extension-layout.js';
import {M02_ARRIVAL_FRAME,M02_CLINIC_RACK} from '../dist/m02-enclave-arrival-plan.js';
import {createM02EnclaveArrival} from '../dist/m02-blender-enclave-arrival.js';

const source=readFileSync(new URL('../dist/assets/m02-enclave-arrivee.glb.gz',import.meta.url));
const raw=gunzipSync(source),load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('lift opening is unchanged; the supply shelf fits its own obstacle without crossing a door apron',async()=>{
 const lift=DOORS.find(o=>o.id==='monte-charge');
 assert.deepEqual([lift.fixed,lift.centre,lift.width,lift.height],[40,92,3,2.6]);
 const pack=await load(),node=pack.getObjectByName('Arrival');
 pack.updateMatrixWorld(true);
 for(const x of [-1.485,-.8,0,.8,1.485])for(const y of [.10,.65,1.12,1.68,2.58]){
  const ray=new T.Raycaster(new T.Vector3(x,y,-1),new T.Vector3(0,0,1),0,1.7);
  assert.deepEqual(ray.intersectObject(node,true),[],JSON.stringify({x,y}));
 }
 const m=new T.Box3().setFromObject(pack.getObjectByName('Medic')),o=M02_CLINIC_RACK;
 assert.ok(m.max.x<=o.hx+.001&&m.min.x>=-o.hx-.001&&m.min.z>=-o.hz-.001&&m.max.z<=o.hz+.001&&m.min.y>=0&&m.max.y<=o.height,JSON.stringify(m));
 const obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 const collider=obstacles.find(o=>o.kind==='clinique-reserve');
 assert.ok(collider);
 assert.ok(!obstacles.some(o=>o!==collider&&(o.y||0)<1.61&&overlap(o,collider)));
 const register=INTERACTIONS.find(i=>i.id==='registre-soins');
 assert.deepEqual([register.x,register.z],[22,84]);
 assert.deepEqual([LIFT_START.x,LIFT_START.z,M02_ARRIVAL_FRAME.z],[43,92,92]);
});

test('one small pack is requested in the enclave; tested fallback remains visible on failure',async()=>{
 assert.ok(source.byteLength<32000);
 for(const good of [true,false]){
  const scene=new T.Scene(),root=new T.Group();scene.add(root);
  const M=Object.fromEntries(['plate','steel','dark','paper'].map(k=>[k,new T.MeshStandardMaterial()]));
  let calls=0;
  const kit=createM02EnclaveArrival(T,root,M,{low:true,load:async()=>{calls++;if(!good)throw Error('offline');return load();}});
  kit.update({x:0,z:-60});await new Promise(r=>setImmediate(r));assert.equal(calls,0);
  kit.update(LIFT_START);await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,good?'ready':'fallback');
  assert.equal(root.children[0].visible,!good);
  if(good){assert.ok(kit.stats().triangles<=2500);assert.ok(kit.stats().meshes<=6);}
 }
});
