import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARCHIVE_BYTES,ARCHIVE_POSES,loadAegisArchiveKit,mountAegisArchive} from '../dist/aegis-archive-blender.js';
import {ARCHIVE_INDEX,REFUGE_STRUCTURE} from '../dist/aegis-refuge-layout.js';

test('Blender archives preserve all footprints and worktop contact',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/archive.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,ARCHIVE_BYTES);assert.ok(packed.length<65_000);
 const kit=await loadAegisArchiveKit(async()=>new Uint8Array(raw));assert.equal(kit.stats().models,3);
 assert.equal(ARCHIVE_POSES.length,8);assert.equal(ARCHIVE_POSES.filter(a=>a.name==='archive-stack').length,6);
 assert.equal(ARCHIVE_POSES.find(a=>a.id===ARCHIVE_INDEX.id).z,ARCHIVE_INDEX.z);
 const keys=['Walnut','DarkWalnut','Graphite','Steel'],materials=Object.fromEntries(keys.map(k=>[k,new T.MeshStandardMaterial()]));
 for(const a of ARCHIVE_POSES){
  const original=REFUGE_STRUCTURE.find(x=>x.id===a.id),node=new T.Group(),root=new T.Group();
  node.position.set(a.x,a.y,a.z);root.add(node);
  const out=kit.mount(T,root,[[a.name,node]],materials,{low:true}),b=new T.Box3().setFromObject(root);
  for(const [axis,radius] of [['x',original.w/2],['z',original.d/2]])assert.ok(b.min[axis]>=a[axis]-radius-.001&&b.max[axis]<=a[axis]+radius+.001,JSON.stringify(b));
  assert.ok(b.min.y>=a.y-.001&&b.max.y<=a.y+original.h+.001,JSON.stringify(b));
  assert.ok(Math.abs(b.max.y-a.y-original.h)<.001,'existing books or lamp remain supported');
  for(const g of out.geometries)g.dispose();
 }
 const root=new T.Group(),out=mountAegisArchive(T,root,kit,materials,true);
 assert.equal(out.assemblies,8);assert.equal(out.batches,4);assert.ok(out.triangles<22_000,String(out.triangles));
 for(const g of out.geometries)g.dispose();for(const m of Object.values(materials))m.dispose();kit.dispose();
});
test('failed archive pack does not add meshes or leave anchors',()=>{
 const root=new T.Group(),sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisArchive(T,root,null,{},true),null);
 assert.equal(mountAegisArchive(T,root,{mount(){throw Error('offline');}},{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
