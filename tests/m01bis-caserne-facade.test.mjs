import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {canOccupy,moveStation,stepStation} from '../dist/m01bis-world.js';
async function station(){
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 assert.ok(b.length<1180000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
function faceRay(scene,x,y,z=4.05,far=1.6){
 return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,0,-1),0,far).intersectObject(scene,true);
}
test('the fire station has genuine recessed glazing, recessed closed shutters and mapped brick',async()=>{
 const model=await station();
 const pane=faceRay(model,8.19,6.26).find(hit=>!hit.object.material.name.startsWith('Lierre'));
 const masonry=faceRay(model,10.05,6.26)[0];
 assert.ok(pane?.object.material.name.includes('Vitrage fumé'),pane?.object.material.name);
 assert.ok(pane.distance-masonry.distance>.24,[pane.distance,masonry.distance]);
 const door=faceRay(model,7,1.96)[0];
 const jamb=faceRay(model,5.18,1.96)[0];
 assert.ok(door?.object.material.name.includes('Acier'),door?.object.material.name);
 assert.ok(door.distance-jamb.distance>.13,[door.distance,jamb.distance]);
 const names=[];
 model.traverse(o=>{
  if(o.isMesh&&o.parent?.name?.startsWith('Station_')&&o.material.name.startsWith('Brique')){
   const uv=o.geometry.getAttribute('uv');assert.ok(uv&&Array.from(uv.array).some(q=>Math.abs(q)>4));
   names.push(o.material.name);
  }
 });
 assert.ok(names.length);
});
test('folded canopy crosses no player route, while service bays stay closed',async()=>{
 const model=await station();
 const play=new T.Raycaster(new T.Vector3(0,1.68,6),new T.Vector3(0,0,-1),0,4.2).intersectObject(model,true);
 assert.deepEqual(play,[]);
 const upward=new T.Raycaster(new T.Vector3(0,1.68,4.74),new T.Vector3(0,1,0),0,2.4).intersectObject(model,true);
 assert.ok(upward.length&&upward.every(i=>i.point.y>3.32));
 const p={x:0,z:6};moveStation(p,0,-4.2);
 assert.ok(p.z<2.10);assert.equal(stepStation(0,p),1);
 for(const x of [-12.4,-7.2,7.2,12.4]){
  const p={x,z:4.7};moveStation(p,0,-3);
  assert.ok(p.z>3.44);assert.equal(canOccupy(x,2.82),false);
 }
});
