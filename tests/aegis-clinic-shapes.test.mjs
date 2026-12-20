import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachAegisClinic,loadAegisClinicKit} from '../dist/aegis-clinic-blender.js';
import {CLINIC_PARTITIONS} from '../dist/aegis-operations-art.js';

test('medical footboards have genuine open grips and the five cabinet crowns remain separable',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/clinique.glb.gz',import.meta.url));
 const kit=await loadAegisClinicKit(async()=>new Uint8Array(gunzipSync(packed)));
 for(const low of [true,false]){
  const root=new T.Group();
  const art=attachAegisClinic(T,root,kit,new Map(),{low,partitions:CLINIC_PARTITIONS});
  try{
   assert.equal(art.stats().batches,6);assert.ok(art.stats().reshapedFaces>500);
   assert.ok(art.stats().triangles-art.stats().originalTriangles<(low?550:980));
   root.updateMatrixWorld(true);
   const ray=new T.Raycaster();
   const hit=(x,y,z,dx,dy,dz,max)=>{
    ray.set(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz));ray.far=max;
    return ray.intersectObject(root,true).length>0;
   };
   for(const x of [14.2,18.5,22.8]){
    assert.equal(hit(x,.707,-7.55,0,0,-1,.22),false,'open carry grip');
    assert.equal(hit(x+.28,.707,-7.55,0,0,-1,.22),true,'molded panel on both sides of grip');
   }
   for(const z of [-1.572,-.786,0,.786,1.572]){
    assert.equal(hit(25.71,2.104,-7.6+z,0,-1,0,.015),true,'each independent top cover');
    if(z<1.56)assert.equal(hit(25.71,2.104,-7.6+z+.393,0,-1,0,.015),false,'open reveal between covers');
   }
  }finally{art.dispose();}
 }
 kit.dispose();
});
