import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {joinM01StationSlabs} from '../dist/m01bis-station-seams.js';

test('Blender station slab thresholds butt together without same-depth strips or gaps',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateWorldMatrix(true,true);
 const get=name=>new T.Box3().setFromObject(scene.getObjectByName(name),true);
 const gaps=()=>[
  get('Station_Asphalte_humide').min.z-get('Station_Carrelage_technique_·_station').max.z,
  get('Station_Carrelage_technique_·_station').min.z-get('Hangar03_Béton_atelier_poli_humide').max.z,
  get('Hangar03_Béton_atelier_poli_humide').min.z-get('Hangar03_Asphalte_humide').max.z,
 ];
 const old=gaps();assert.ok(old.every(x=>x<-.02),JSON.stringify(old));
 assert.equal(joinM01StationSlabs(T,scene),3);
 const updated=gaps();assert.ok(updated.every(x=>Math.abs(x)<.00001),JSON.stringify(updated));
 assert.equal(joinM01StationSlabs(T,scene),0);
});
