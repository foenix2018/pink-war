import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy} from '../dist/m01bis-world.js';

const props=[
 ['aegis07-initial',/Groupe · (inox satiné|vitrage de mesure|luminescence instrument)/,[-4.8,.82,-22.75],[-4.27,1.79,-22.217],1240000],
 ['terrasse-a3',/^A3 · /,[114.70,5.79,-98.27],[115.52,6.21,-97.69],510000],
 ['archives-vegetales',/^VEILLE · /,[114.87,.94,-44.76],[115.75,1.70,-44.05],1390000]
];
for(const [id,material,min,max,budget] of props)test(id+': pièces HD compactes, dans l’encombrement de l’équipement',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/'+id+'.glb',import.meta.url));
 assert.ok(b.length<budget,b.length.toString());
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const limits=new T.Box3(new T.Vector3(...min),new T.Vector3(...max));
 const found=[],pbr=[];
 const snapshot=[];
 scene.traverse(o=>{
  if(!o.isMesh||!material.test(o.material.name.replaceAll('_',' ')))return;
  const bounds=new T.Box3().setFromObject(o);found.push(bounds);
  if(o.material.metalness>.73&&o.material.roughness<.36)pbr.push(o.material.name);
  snapshot.push(o.material.name);
 });
 assert.ok(found.length>=3,JSON.stringify(snapshot));
 assert.ok(pbr.length,JSON.stringify(snapshot));
 for(const b of found)assert.ok(limits.containsBox(b),JSON.stringify({id,b}));
});
test('les accès du poste A3 et du terminal restent libres',()=>{
 const gates=Array(10).fill(true);
 for(const [x,z] of [[115.72,-97.21],[116.45,-46.47],[1.04,-16.5]])assert.ok(canOccupy(x,z,.29,...gates));
});
