import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {planM14Furniture} from '../dist/m14-room-props.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
const p=planM14Furniture(L.chapterSpaces()).find(p=>p.type==='controlcore');
test('PINK rack replaces one original server and hangs its monitor on the rear partition',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.optical.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'optical',p,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,7);assert.ok(s.triangles<1800&&s.bytes<20000);
 for(const args of [[false,false,false,'waiting'],[false,true,false,'coupled'],[true,true,false,'complete'],[false,false,false,'waiting']]){
  a.setState(...args.slice(0,3));assert.equal(a.stats().state,args.at(-1));
 }
 const wall=L.chapterSpaces().walls.find(w=>w.id==='s14-pink-0-back');
 assert.equal(p.face,-Math.PI/2);
 assert.ok(Math.abs((p.x+1.035)-(wall.x-wall.w/2))<.01);
 const models=root.children[0].children.filter(o=>o.isMesh&&!o.isInstancedMesh);
 for(const obj of models){
  const pos=obj.geometry.attributes.position;
  if(obj.position.length()>0)continue;
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<1.999){
   assert.ok(Math.abs(pos.getX(i))<=p.d/2+.001);
   assert.ok(Math.abs(pos.getZ(i))<=p.w/2+.001);
  }
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const missing=createAdminDevice(T,root,mats,'optical',p,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await missing.ready,false);assert.equal(fallback.visible,true);missing.dispose();
});
