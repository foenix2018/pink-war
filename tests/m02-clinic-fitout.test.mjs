import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {DOORS,INTERACTIONS,roomAt,extensionObstacles} from '../dist/m02-extension-layout.js';
import {M02_CLINIC_FITOUT} from '../dist/m02-clinic-fitout-plan.js';
import {createM02ClinicFitout} from '../dist/m02-blender-clinic-fitout.js';

const file=readFileSync(new URL('../dist/assets/m02-dispensaire-soins.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('dispensary cabinet matches its physical footprint and leaves the door and register clear',async()=>{
 const model=await load();
 const boxes=extensionObstacles({open:DOORS.map(d=>d.id)}),[wash,wall]=M02_CLINIC_FITOUT;
 const o=boxes.find(q=>q.kind==='clinique-lavage');
 assert.equal(roomAt(o.x,o.z),'dispensaire');
 assert.ok(!boxes.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
 assert.ok(!overlap(o,{x:20,z:89.35,hx:1.55,hz:1.2}));
 assert.ok(!overlap(o,{...INTERACTIONS.find(p=>p.id==='registre-soins'),hx:1.2,hz:1.2}));
 const b=new T.Box3().setFromObject(model.getObjectByName(wash.name));
 assert.ok(b.min.x>=-wash.hx&&b.max.x<=wash.hx&&b.min.z>=-wash.hz&&b.max.z<=wash.hz&&b.min.y>=0&&b.max.y<1.32);
 const w=new T.Box3().setFromObject(model.getObjectByName(wall.name));
 assert.ok(w.min.y>=1.55&&w.max.y<=2.65&&w.min.z>=-.22);
});
test('dispensary models load only locally, use at most six draws and retain fallback',async()=>{
 assert.ok(file.byteLength<30000);
 for(const succeeds of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);
  const M=Object.fromEntries(['plate','steel','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
  let calls=0;
  const kit=createM02ClinicFitout(T,group,M,{load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  kit.update({x:-10,z:-70});assert.equal(calls,0);
  kit.update({x:20,z:92});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  const root=group.children[0];assert.equal(root.children[0].visible,!succeeds);
  if(succeeds)assert.ok(kit.stats().meshes<=6&&kit.stats().triangles<2000);
 }
});
