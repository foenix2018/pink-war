import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {moveStation,stepStation} from '../dist/m01bis-world.js';
async function street(){
 const b=readFileSync(new URL('../dist/assets/m01bis/quartier-secours.glb',import.meta.url));
 assert.ok(b.length<750000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
function hits(scene,origin,dir,far){
 return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir),0,far).intersectObject(scene,true);
}
test('opal glazing belongs to each side wing, and light strips fit under the modelled canopy',async()=>{
 const model=await street();
 for(const x of [23.80,32.06]){
  const h=hits(model,[x,2.29,-48.75],[0,0,-1],1.45).find(h=>h.object.material.name.includes('Vitrage opale'));
  assert.ok(h,[x]);assert.ok(h.point.z<-49.32&&h.point.z>-49.43);
 }
 const shade=hits(model,[27.93,2.40,-47.54],[0,1,0],2.20);
 assert.ok(shade.some(h=>h.object.material.name.includes('Diffuseur opale')));
 assert.ok(shade.every(h=>h.point.y>3.74));
});
test('new details clear the actual animated entrance and the medical objective remains reachable',async()=>{
 const model=await street();
 const leaves=model.children.filter(o=>/^Quartier04_Porte_[GD]/.test(o.name));
 assert.equal(leaves.length,4,'same two batches per moving leaf');
 assert.ok(hits(model,[27.93,1.63,-49.67],[0,0,-1],.93).length);
 for(const leaf of leaves)leaf.position.x+=(leaf.name.startsWith('Quartier04_Porte_G')?-1:1)*2.75;
 model.updateMatrixWorld(true);
 for(const x of [25.32,27.93,29.9])assert.deepEqual(hits(model,[x,1.68,-49.67],[0,0,-1],3),[]);
 const p={x:27.90,z:-47.82};moveStation(p,0,-6,true,true,true);
 assert.ok(p.z<-53.2);assert.equal(stepStation(9,p),10);
});
