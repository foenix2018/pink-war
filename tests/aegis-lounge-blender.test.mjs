import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LOUNGE_BYTES,LOUNGE_POSES,loadAegisLoungeKit,mountAegisLounge} from '../dist/aegis-lounge-blender.js';
import {REFUGE_STRUCTURE} from '../dist/aegis-refuge-layout.js';

test('lounge Blender pack has two models within original walkable furniture footprints',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/lounge.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,LOUNGE_BYTES);assert.ok(packed.length<56_000);
 const kit=await loadAegisLoungeKit(async()=>new Uint8Array(raw));assert.equal(kit.stats().models,2);
 const mat=new T.MeshStandardMaterial(),keys=['Walnut','DarkWalnut','Graphite','Steel','Mattress','Blanket','Linen','Binding'];
 const mats=Object.fromEntries(keys.map(k=>[k,mat]));assert.equal(LOUNGE_POSES.length,3);
 for(const a of LOUNGE_POSES){
  const original=REFUGE_STRUCTURE.find(x=>x.id===a.id),node=new T.Group(),root=new T.Group();
  node.position.set(a.x,a.y,a.z);root.add(node);
  const out=kit.mount(T,root,[[a.name,node]],mats,{low:true}),b=new T.Box3().setFromObject(root);
  assert.ok(b.min.x>=a.x-original.w/2-.001&&b.max.x<=a.x+original.w/2+.001,JSON.stringify(b));
  assert.ok(b.min.z>=a.z-original.d/2-.001&&b.max.z<=a.z+original.d/2+.001,JSON.stringify(b));
  assert.ok(b.min.y>=a.y-.001&&b.max.y<=a.y+original.h+.001,JSON.stringify(b));
  if(a.name==='lounge-table')assert.ok(Math.abs(b.max.y-a.y-.51)<.001,'tabletop supports the existing reading items');
  for(const g of out.geometries)g.dispose();
 }
 const root=new T.Group(),before=root.children.length;
 const mounted=mountAegisLounge(T,root,kit,mats,true);assert.equal(mounted.assemblies,3);assert.ok(mounted.triangles<9_000,JSON.stringify(mounted.triangles));
 for(const g of mounted.geometries)g.dispose();kit.dispose();mat.dispose();
});
test('failed lounge load or mount does not add any anchors',()=>{
 const root=new T.Group(),sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisLounge(T,root,null,{},true),null);
 assert.equal(mountAegisLounge(T,root,{mount(){throw Error('offline');}},{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
