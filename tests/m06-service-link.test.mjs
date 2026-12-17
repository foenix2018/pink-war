import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DOORS,INTERACTIONS,buildCollisions} from '../dist/m06-layout.js';
import {loadM06ServiceLink} from '../dist/m06-service-link.js';
const root=new URL('../',import.meta.url),read=p=>file(new URL(p,root)),b=read('dist/assets/m06/models/service-link.glb.gz');
const raw=gunzipSync(b),model=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
test('service ribbon connects authored breach and apron and leaves the old navigation footprint',()=>{
 const data=JSON.parse(read('tools/blender/m06_service_link.json'));
 const door=DOORS.find(d=>d.id==='portail'),interact=INTERACTIONS.find(i=>i.id==='commande');
 assert.deepEqual([door.fixed,door.width,interact.x,interact.z],[66,6,4.7,67.65]);
 assert.deepEqual(data.spine[0],[-30.12,84]);
 assert.ok(data.spine.at(-1)[1]>door.fixed+2.9);
 const collision=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const [i,[x,z]] of data.spine.entries()){
   assert.ok(!collision.some(c=>(c.y||0)<.1&&c.height>.12&&Math.abs(c.x-x)<c.hx+1.23&&Math.abs(c.z-z)<c.hz+1.23),i);
 }
 for(const mesh of model.meshes)for(const p of mesh.primitives){
   const a=model.accessors[p.attributes.POSITION];
   assert.ok(a.min[1]>=.033&&a.max[1]<.05);
 }
 assert.equal(model.nodes.length,2);
 assert.equal(model.images,undefined);
 assert.ok(b.length<28_000);
});
test('both Blender slabs share final material batches and the fallback cannot alter the scene',async()=>{
 const root=new T.Group(),M={};
 for(const n of model.materials)M[n.name]=new T.MeshStandardMaterial({name:n.name});
 const ready=await loadM06ServiceLink(T,root,M,async()=>new Response(b));
 assert.equal(ready.loaded,true);
 assert.ok(ready.meshes<=9&&ready.sourceMeshes>ready.meshes,ready);
 assert.equal(root.children.length,1);
 await assert.rejects(loadM06ServiceLink(T,root,M,async()=>new Response('',{status:404})),/404/);
 assert.equal(root.children.length,1);
});
