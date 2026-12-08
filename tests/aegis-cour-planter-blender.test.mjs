import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COUR_PLANTER_BYTES,loadAegisCourPlanterKit,mountAegisCourPlanter} from '../dist/aegis-cour-planter-blender.js';
import {COURTYARD_SHAFT} from '../dist/aegis-resistance-layout.js';

test('Blender courtyard planter fits its old footprint, including every irrigation clip',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/cour-planter.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,COUR_PLANTER_BYTES);assert.ok(packed.length<34_000);
 const kit=await loadAegisCourPlanterKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,1);
 const mats=Object.fromEntries(['Steel','Graphite','StoneArmor','Zinc','AgedCopper','GardenHose','Marking'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisCourPlanter(T,root,kit,mats,true);
 assert.equal(actual.assemblies,1);
 assert.ok(actual.batches<=7);
 assert.ok(actual.triangles<3500,String(actual.triangles));
 const {x,z,treeFloor}=COURTYARD_SHAFT;
 for(const mesh of root.children){
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const r=Math.hypot(p.getX(i)-x,p.getZ(i)-z),y=p.getY(i)-treeFloor;
   assert.ok(r<=2.571&&y>=-.005&&y<.99);
   if(y>.62)assert.ok(r<2.39,'hose and valve stay inside the coping');
  }
 }
 root.updateMatrixWorld(true);
 const outside=new T.Raycaster(new T.Vector3(x+3.1,treeFloor+.31,z),new T.Vector3(-1,0,0)).intersectObjects(root.children)[0];
 assert.ok(outside&&outside.point.x>x+2.2,'outer masonry is visible from the path');
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('failed courtyard asset can leave original tree planter and hoses',()=>{
 const root=new T.Group(), sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisCourPlanter(T,root,null,{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
