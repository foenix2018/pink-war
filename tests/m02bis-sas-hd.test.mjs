import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {arrivalMaterialKind,arrivalSurfacePixel,attachM02ArrivalFitout} from '../dist/m02bis-arrival-fitout.js';
test('la finition distingue le platelage en acier du béton et laisse le dispensaire dans sa résine',()=>{
 assert.equal(arrivalMaterialKind('Arrivée · acier de platelage'),'deck');
 assert.equal(arrivalMaterialKind('Arrivée · béton gris du couloir'),'concrete');
 assert.equal(arrivalMaterialKind('Résine minérale · sol continu des Épars'),null);
 for(const k of ['deck','concrete'])for(const x of [0,1,73,127])
  assert.deepEqual(arrivalSurfacePixel(x,127,128,k),arrivalSurfacePixel(x+128,-1,128,k));
 assert.ok(arrivalSurfacePixel(45,28,128,'deck').rough<arrivalSurfacePixel(45,28).rough);
});
test('les nouvelles matières s’appliquent en local aux dalles, les commandes restent murales',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/arrivee-bas-niveaux.glb',import.meta.url));
 assert.ok(b.length<700000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 attachM02ArrivalFitout(T,scene,{low:true});
 scene.updateMatrixWorld(true);
 let deck,concrete,doors=0;
 scene.traverse(o=>{
  if(o.name.startsWith('LiftLeaf_'))doors++;
  if(!o.isMesh)return;
  if(arrivalMaterialKind(o.material.name)==='deck')deck=o;
  if(arrivalMaterialKind(o.material.name)==='concrete')concrete=o;
 });
 assert.ok(deck&&concrete&&doors>1);
 assert.equal(deck.material.map.image.width,128);
 assert.equal(concrete.material.roughnessMap.image.width,128);
 assert.ok(deck.material.metalness>.38&&concrete.material.metalness===0);
 const rays=(x,z)=>new T.Raycaster(new T.Vector3(x,.21,z),new T.Vector3(0,-1,0),0,.28).intersectObject(scene,true);
 for(const [x,z] of [[43,92],[40.04,92],[30,92],[20,91.25]])
  assert.ok(rays(x,z).some(r=>Math.abs(r.point.y)<.022));
 assert.equal(new T.Raycaster(new T.Vector3(38,1.30,92),new T.Vector3(-1,0,0),0,17).intersectObject(scene,true).length,0);
});
