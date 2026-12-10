import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DETAIL_PROPS,buildCollisions,walkSurfaces} from '../dist/m13-layout.js';
import {BIO_EQUIPMENT_URL,BIO_EQUIPMENT_IDS,isM13BioEquipment,createM13BioEquipment} from '../dist/m13-bio-equipment.js';

const mats=()=>Object.fromEntries(['steel','dark','concrete'].map(id=>[id,new T.MeshStandardMaterial()]));

test('both types of BIO-LAB equipment are instanced at the original furniture footprints',async()=>{
 const root=new T.Group(),bytes=readFileSync(BIO_EQUIPMENT_URL);
 const eq=createM13BioEquipment(T,root,mats(),DETAIL_PROPS,{fetchImpl:async()=>new Response(bytes)});
 assert.equal(await eq.ready,true);
 assert.deepEqual(eq.stats(),{mode:'blender',triangles:4360,bytes:bytes.length,batches:10});
 const pos=new T.Vector3(),m=new T.Matrix4(),colliders=buildCollisions();
 for(const mesh of root.children[0].children){
  const k=mesh.name.split(' / ')[0],sites=DETAIL_PROPS.filter(s=>BIO_EQUIPMENT_IDS[k].includes(s.id));
  assert.equal(sites.length,2);
  for(const [i,s] of sites.entries()){
   assert.ok(isM13BioEquipment(s.id));
   assert.ok(walkSurfaces(s.x,s.z).some(r=>r.height===s.y));
   assert.ok(colliders.some(c=>c.kind===s.id&&c.x===s.x&&c.z===s.z&&c.hx===s.w/2&&c.hz===s.d/2));
   mesh.getMatrixAt(i,m);
   const p=mesh.geometry.attributes.position;
   for(let j=0;j<p.count;j++){
    pos.fromBufferAttribute(p,j).applyMatrix4(m);
    assert.ok(Math.abs(pos.x-s.x)<=s.w/2+.001&&Math.abs(pos.z-s.z)<=s.d/2+.001);
    assert.ok(pos.y>=s.y-.001&&pos.y<=s.y+s.h+.001);
   }
  }
 }
 eq.dispose();assert.equal(root.children.length,0);
});

test('missing equipment bundle and early unload retain a safe native fallback or dispose cleanly',async()=>{
 const root=new T.Group(),fallback=createM13BioEquipment(T,root,mats(),DETAIL_PROPS,{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');fallback.dispose();
 const eq=createM13BioEquipment(T,root,mats(),DETAIL_PROPS,{fetchImpl:async()=>new Response(readFileSync(BIO_EQUIPMENT_URL))});
 eq.dispose();assert.equal(await eq.ready,false);assert.equal(root.children.length,0);
});
