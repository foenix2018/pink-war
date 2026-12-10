import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TANKS,DETAIL_PROPS,DRESS_PROPS,walkSurfaces} from '../dist/m13-layout.js';
import {planBioContactShadows,createM13BioShadows} from '../dist/m13-bio-shadows.js';
import {shadowsEnabled,setShadowsEnabled} from '../dist/shadow-options.js';
import {attachM13Occupants,OCCUPANT_URL} from '../dist/m13-occupant.js';

test('contact shadow meshes sit on the proper slab and follow the existing setting immediately',()=>{
 const was=shadowsEnabled(),root=new T.Group();
 try{
  setShadowsEnabled(true);
  const a=createM13BioShadows(T,root,TANKS,[...DETAIL_PROPS,...DRESS_PROPS]);
  assert.deepEqual(a.stats(),{patches:17,shadowPasses:0});
  assert.equal(root.children.length,2);
  const p=planBioContactShadows(TANKS,[...DETAIL_PROPS,...DRESS_PROPS]);
  for(const s of [...p.cyl,...p.blocks]){
   assert.ok(walkSurfaces(s.x,s.z).some(t=>Math.abs(s.y-t.height)<.03));
   assert.ok(s.x>25&&s.x<55&&s.z>=25&&s.z<41);
  }
  setShadowsEnabled(false);assert.equal(a.stats().patches,0);assert.ok(root.children.every(o=>!o.visible));
  setShadowsEnabled(true);assert.equal(a.stats().patches,17);assert.ok(root.children.every(o=>o.visible));
  a.dispose();assert.equal(root.children.length,0);
 }finally{setShadowsEnabled(was);}
});
test('new Blender silhouettes share three mesh variants without reviving already released occupants',async()=>{
 const src=readFileSync(OCCUPANT_URL),g=new T.BoxGeometry(),m=new T.MeshStandardMaterial({vertexColors:true});
 const fake=TANKS.map(t=>({id:t.id,o:new T.Mesh(g,m)}));
 for(const a of fake){a.o.position.y=8.85;a.o.visible=a.id.startsWith('bio-');}
 const a=attachM13Occupants(T,fake,{fetchImpl:async()=>new Response(src)});
 assert.equal(await a.ready,true);
 assert.deepEqual(a.stats(),{mode:'blender',triangles:18504,bytes:src.length});
 assert.equal(new Set(fake.map(s=>s.o.geometry)).size,3);
 assert.equal(fake.filter(s=>s.o.visible).length,4);
 for(const p of fake){
  assert.ok(p.o.geometry.attributes.color);
  assert.equal(p.o.position.y,p.id.startsWith('bio-')?8.85-.12:8.85);
  assert.ok(p.o.geometry.boundingSphere.radius<1.10);
 }
 a.dispose();g.dispose();m.dispose();
});
