import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {veilleLockerBay} from '../dist/m01-caserne-controls.js';
import {m01LockerAssembly,streamM01Lockers} from '../dist/m01-blender-lockers.js';
const asset=readFileSync(new URL('../dist/assets/m01-workshop/locker-room.glb.gz',import.meta.url));
const parse=()=>new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(asset)).buffer,'').then(v=>v.scene);
const settle=async job=>{
 for(let i=0;i<40&&job.stats()==='loading';i++)await new Promise(r=>setTimeout(r,10));
 return job.stats();
};
const make=()=>{
 const parent=new T.Scene(),root=new T.Group();parent.add(root);
 const slots=extensionObstacles().filter(m01LockerAssembly).map(o=>{
  const fallback=new T.Group();root.add(fallback);
  return {o,anchor:m01LockerAssembly(o),y:o.y||0,fallback};
 });
 return {root,slots};
};

test('the compact Blender asset uses prototypes, and the west row opens exactly at the authored Veille bay',async()=>{
 assert.ok(asset.length<42000);
 const gltf=await parse();let tris=0;
 gltf.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.hasAttribute('uv'));tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 assert.ok(tris<2100);
 for(const id of ['Door','Frame','Bench'])assert.ok(gltf.getObjectByName(id));
 const w=make().slots.find(s=>s.anchor.name==='West');
 const b=veilleLockerBay(w.o,INTERACTIONS.find(i=>i.id==='casier'));
 assert.equal(b.index,8);assert.ok(Math.abs((w.o.z-4.2+(.5+b.index)*.6)-b.z)<.001);
});

test('one download adds instanced doors without covering the real casier or widening the bench',async()=>{
 const {root,slots}=make();let req=0;
 const job=streamM01Lockers(root,slots,{load:()=>{req++;return parse();}});
 job.update({x:-10,z:-10});assert.equal(job.stats(),'idle');
 job.update({x:-83,z:69});job.update({x:-83,z:69});
 assert.equal(await settle(job),'ready');assert.equal(req,1);
 for(const {o,anchor,fallback} of slots){
  assert.equal(fallback.visible,false);
  const object=root.getObjectByName('Caserne 07 / '+anchor.name),bb=new T.Box3().setFromObject(object);
  assert.ok(Math.abs(bb.min.x-o.x)<o.hx+.05&&Math.abs(bb.max.x-o.x)<o.hx+.05);
  assert.ok(Math.abs(bb.min.z-o.z)<o.hz+.05&&Math.abs(bb.max.z-o.z)<o.hz+.05);
  assert.ok(bb.min.y>=-.00001&&bb.max.y<=o.height+.001);
  const batch=object.children.find(m=>m.isInstancedMesh);
  if(anchor.name!=='Bench'){
   assert.equal(batch.count,anchor.name==='West'?13:14);
   if(anchor.name==='West'){
    const matrix=new T.Matrix4(),point=new T.Vector3(),hole=-4.2+8.5*.6;
    for(let i=0;i<batch.count;i++){batch.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);assert.ok(Math.abs(point.x-hole)>.59);}
   }
  }else assert.equal(batch,undefined);
 }
});
test('failed or incomplete assets keep all original furniture live',async()=>{
 for(const load of [async()=>{throw Error('offline');},async()=>new T.Scene()]){
  const {root,slots}=make(),job=streamM01Lockers(root,slots,{load});
  job.update({x:-83,z:69});assert.equal(await settle(job),'fallback');
  assert.ok(slots.every(s=>s.fallback.visible));
 }
});
