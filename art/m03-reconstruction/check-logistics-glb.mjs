import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {createM03Art} from '../../dist/m03-reconstruction-art.js';
const [openingDir,logisticsDir]=process.argv.slice(2);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function load(dir,name){
  const packed=readFileSync(join(dir,name+'.glb'));
  return (await loader.parseAsync(packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength),'')).scene;
}
const [avenue,annexe,atelier,depot]=await Promise.all([
  load(openingDir,'avenue'),load(openingDir,'annexe'),load(logisticsDir,'atelier'),load(logisticsDir,'depot')
]);
const lights=[JSON.parse(readFileSync(join(openingDir,'ouverture.json'))),JSON.parse(readFileSync(join(logisticsDir,'logistique.json')))].flatMap(j=>j.lights);
const scene=new T.Scene(),art=createM03Art(T,scene,{sector:{avenue,annexe,atelier,depot,ambulance:new T.Group(),meta:{lights}},compact:true});
art.build();
for(const id of ['kit','verin','cellules']){
  const count=art.stats().props[id].total;
  assert.ok(count>0,id+' exported as separate meshes');
  assert.equal(art.stats().props[id].visible,count);
  art.markDone(id,true); assert.equal(art.stats().props[id].visible,0);
  art.markDone(id,false);assert.equal(art.stats().props[id].visible,count);
}
art.setPower('annexe',true);assert.equal(art.stats().annexePowered,true);
console.log('Meshopt décodé : avenue, annexe, atelier, dépôt ; modèles récupérables distincts des meubles.');
