import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COUR_ENTRY_BYTES,loadAegisCourEntryKit,mountAegisCourEntry} from '../dist/aegis-cour-entry-blender.js';
import {DISTRICT_ENTRIES} from '../dist/hideout-district-layout.js';
import {createHideoutDistrictArt} from '../dist/hideout-district-art.js';

test('Blender canopy is shallow and leaves the full doorway volume empty',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/cour-entry.glb.gz',import.meta.url)));
 assert.equal(raw.length,COUR_ENTRY_BYTES);
 const kit=await loadAegisCourEntryKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,1);
 const mats=Object.fromEntries(['Steel','Graphite','SlateEnamel','Copper','PorcelainLight'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisCourEntry(T,root,kit,mats,true);
 assert.equal(actual.assemblies,1);assert.ok(actual.batches<=5);
 assert.ok(actual.triangles<2100,String(actual.triangles));
 const d=DISTRICT_ENTRIES.home;
 const free=new T.Box3(new T.Vector3(-d.width/2+.001,0,d.z),new T.Vector3(d.width/2-.001,2.60,d.z+1));
 const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()],tri=new T.Triangle(...points);
 for(const mesh of root.children){
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   points.forEach((v,j)=>v.fromBufferAttribute(pos,i+j));assert.ok(!free.intersectsTriangle(tri));
  }
 }
 const bounds=new T.Box3().setFromObject(root);
 assert.ok(bounds.max.z<d.z+.84,'reduced projection compared with the old sign at +1.356m');
 assert.ok(bounds.min.y>=0);assert.ok(bounds.max.y<3.45);
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('district renders all three entrance labels and original collision if art is missing',()=>{
 const district=createHideoutDistrictArt(T,{low:true});
 const s=district.snapshot();
 assert.equal(s.courEntryBlender,false);assert.equal(s.blocks.length,3);assert.equal(s.collision.length,6);
 district.dispose();
});
