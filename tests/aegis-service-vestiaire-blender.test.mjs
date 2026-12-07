import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {VESTIAIRE_BYTES,VESTIAIRE_POSES,loadAegisVestiaireKit,mountAegisVestiaire} from '../dist/aegis-service-vestiaire-blender.js';
import {REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';

test('Blender service furniture preserves the four envelopes beside the outfit station',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/service-vestiaire.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,VESTIAIRE_BYTES);assert.ok(packed.length<56_000);
 const kit=await loadAegisVestiaireKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,2);
 const mats=Object.fromEntries(['Steel','Graphite','Blanket','Linen','SageEnamel','SlateEnamel','Rubber','Aluminium'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisVestiaire(T,root,kit,mats,true);
 assert.equal(actual.assemblies,4);
 assert.ok(actual.batches<=8);
 assert.ok(actual.triangles<10_000,String(actual.triangles));
 const station=REFUGE_STATIONS.find(a=>a.id==='hub-outfits');
 for(const a of VESTIAIRE_POSES){
  const scene=new T.Group();const n=new T.Group();n.position.set(a.x,a.y,a.z);scene.add(n);
  const local=kit.mount(T,scene,[[a.kind==='locker'?'service-locker':'service-counter',n]],mats,{low:true});
  const b=new T.Box3().setFromObject(scene);
  assert.ok(b.min.x>=a.x-a.w/2-.005&&b.max.x<=a.x+a.w/2+.005,JSON.stringify(b));
  assert.ok(b.min.z>=a.z-a.d/2-.005&&b.max.z<=a.z+a.d/2+.005,JSON.stringify(b));
  assert.ok(b.min.y>=a.y-.005&&b.max.y<=a.y+a.h+.03,JSON.stringify(b));
  assert.ok(station.z-b.max.z>2.65);
  for(const geo of local.geometries)geo.dispose();
 }
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('no service vestiaire pack leaves the host scene intact',()=>{
 const root=new T.Group(), sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisVestiaire(T,root,null,{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
