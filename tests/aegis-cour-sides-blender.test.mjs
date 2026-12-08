import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COUR_SIDES_BYTES,loadAegisCourSidesKit,mountAegisCourSides} from '../dist/aegis-cour-sides-blender.js';
import {DISTRICT_ENTRIES} from '../dist/hideout-district-layout.js';
import {createHideoutDistrictArt} from '../dist/hideout-district-art.js';

test('both Blender public entrances are distinct and keep their door and circulation clear',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/cour-sides.glb.gz',import.meta.url)));
 assert.equal(raw.length,COUR_SIDES_BYTES);
 const kit=await loadAegisCourSidesKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,4);
 const mats=Object.fromEntries(['Steel','Graphite','CommandEnamel','ClinicEnamel','SignalAmber','SignalBlue','PorcelainLight'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisCourSides(T,root,kit,mats,true);
 assert.equal(actual.assemblies,6);assert.ok(actual.batches<=7);
 assert.ok(actual.triangles<5300,String(actual.triangles));
 const openings=[DISTRICT_ENTRIES.command,DISTRICT_ENTRIES.clinic].map(d=>new T.Box3(
  new T.Vector3(d.x-d.width/2+.001,0,d.z),new T.Vector3(d.x+d.width/2-.001,2.60,d.z+1.40)));
 const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()],tri=new T.Triangle(...points);
 for(const mesh of root.children){
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i+=3){
   points.forEach((v,j)=>v.fromBufferAttribute(pos,i+j));assert.ok(openings.every(r=>!r.intersectsTriangle(tri)));
  }
 }
 assert.ok(new T.Box3().setFromObject(root).max.z<DISTRICT_ENTRIES.clinic.z+.92);
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('district renders all three entrance labels and original collision if art is missing',()=>{
 const district=createHideoutDistrictArt(T,{low:true});
 const s=district.snapshot();
 assert.equal(s.courSidesBlender,false);assert.equal(s.blocks.length,3);assert.equal(s.collision.length,6);
 district.dispose();
});
