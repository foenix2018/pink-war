import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SERVICE_SAS_BYTES,SAS_DOOR_IDS,SAS_PROPS,sasFramePlacements,loadAegisSasKit,mountAegisSas} from '../dist/aegis-service-sas-blender.js';
import {REFUGE_DOORS} from '../dist/aegis-refuge-layout.js';

test('Blender service casings clear both complete door openings',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/service-sas.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,SERVICE_SAS_BYTES);assert.ok(packed.length<48_000);
 const kit=await loadAegisSasKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,5);
 const mats=Object.fromEntries(['Steel','Graphite','SlateEnamel','Rubber','Copper','Walnut'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisSas(T,root,kit,mats,true);
 assert.equal(actual.assemblies,8);
 assert.ok(actual.batches<=6);
 assert.ok(actual.triangles<9000,String(actual.triangles));
 const radio=SAS_PROPS.find(a=>a.id==='sortie-pupitre');
 root.updateMatrixWorld(true);
 const shelf=new T.Raycaster(new T.Vector3(radio.x,radio.y+1.35,radio.z),new T.Vector3(0,-1,0)).intersectObjects(root.children)[0];
 assert.ok(shelf&&Math.abs(shelf.point.y-(radio.y+1.231))<.002,'radio seats flush on the console');
 for(const d of REFUGE_DOORS.filter(d=>SAS_DOOR_IDS.includes(d.id))){
  for(const [i,[name,x,y,z,s]] of sasFramePlacements(d).entries()){
   const scene=new T.Group(),n=new T.Group();n.position.set(x,y,z);n.scale.x=s;scene.add(n);
   const item=kit.mount(T,scene,[[name,n]],mats,{low:true});
   const b=new T.Box3().setFromObject(scene);
   if(i===0)assert.ok(b.min.x>=d.x+d.width/2);
   if(i===1)assert.ok(b.max.x<=d.x-d.width/2);
   if(i===2)assert.ok(b.min.y>=d.y+2.60);
   for(const g of item.geometries)g.dispose();
  }
 }
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('missing Blender decoration does not interfere with the scene',()=>{
 const root=new T.Group(), sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisSas(T,root,null,{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
