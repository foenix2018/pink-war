import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LOGISTICS_BYTES,LOGISTICS_RACKS,loadAegisLogisticsKit,mountAegisLogistics} from '../dist/aegis-logistics-blender.js';
import {AEGIS_FREIGHT_BAY as bay} from '../dist/aegis-refuge-layout.js';

test('Blender tug, charger and three shelves stay on their service-deck anchors',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/logistics.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,LOGISTICS_BYTES);assert.ok(packed.length<85_000);
 const kit=await loadAegisLogisticsKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,3);
 const mats=Object.fromEntries(['Steel','Graphite','SlateCoat','Rubber','Amber','Charge'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisLogistics(T,root,kit,mats,true);
 assert.equal(actual.assemblies,5);assert.ok(actual.batches<=6);
 assert.ok(actual.triangles<14_000, actual.triangles);
 root.updateMatrixWorld(true);
 const cast=(x,y,z,dir)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(...dir)).intersectObjects(root.children);
 for(const rack of LOGISTICS_RACKS)for(let k=0;k<6;k++){
  const shelfY=rack.y+.09+k*(rack.h-.17)/5+.0285;
  const hit=cast(rack.x,shelfY+.12,rack.z,[0,-1,0])[0];
  assert.ok(hit&&Math.abs(hit.point.y-shelfY)<.002,'stock sits on its original shelf');
 }
 for(const x of [-.61,.61])for(const z of [-.79,.79]){
  const hit=cast(bay.x+x,bay.y-.02,bay.z+z,[0,1,0])[0];
  assert.ok(hit&&Math.abs(hit.point.y-bay.y)<.003,'four wheels touch floor and normals face outside');
 }
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('no logistics pack leaves the host scene intact',()=>{
 const root=new T.Group(), sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisLogistics(T,root,null,{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
