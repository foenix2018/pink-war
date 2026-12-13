import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {moveStation,stepStation} from '../dist/m01bis-world.js';
async function store(){
 const b=readFileSync(new URL('../dist/assets/m01bis/boutique-ouest.glb',import.meta.url));
 assert.ok(b.length<940000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
function hits(scene,origin,dir,far){
 return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir),0,far).intersectObject(scene,true);
}
test('weathered glass is confined to the shopfront edges and the steel lintel stands over the breach',async()=>{
 const model=await store();
 for(const x of [22.05,33.60]){
  const h=hits(model,[x,2.0,-77.7],[0,0,1],2.20).find(h=>h.object.material.name.includes('Verre fracturé'));
  assert.ok(h,[x]);assert.ok(Math.abs(h.point.z+76.12)<.075,h.point.z);
 }
 const lintel=hits(model,[28.14,1.98,-76.13],[0,1,0],1.45).find(h=>h.object.name.startsWith('Vitrine06_')||h.object.parent?.name.startsWith('Vitrine06_'));
 assert.ok(lintel&&lintel.point.y>2.66);
 for(const x of [25.9,27.7,28.14,29.3]){
  assert.deepEqual(hits(model,[x,1.70,-75.22],[0,0,-1],2.88),[]);
 }
 assert.ok(model.children.some(o=>o.name.startsWith('Vitrine06_')));
});
test('the damaged display front is passable on foot in both directions and progression advances once',()=>{
 const p={x:28.14,z:-74.62};
 moveStation(p,0,-3.22,true,true,true,true);
 assert.ok(p.z<-77.7);assert.equal(stepStation(12,p),13);
 moveStation(p,0,3.22,true,true,true,true);
 assert.ok(Math.abs(p.z+74.62)<.05);assert.equal(stepStation(13,p),13);
});
