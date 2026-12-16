import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {viaductFinishKey,viaductGrain} from '../dist/m01bis-viaduct-wear.js';
test('les grains du béton et du métal raccordent, sans appliquer la patine au bitume ni au verre',()=>{
 assert.equal(viaductFinishKey('Patine du béton fracassé · ciment froid'),'concrete');
 assert.equal(viaductFinishKey('Patine du béton fracassé · alliage de capotage'),'steel');
 assert.equal(viaductFinishKey('Vitrage fumé'),null);
 assert.equal(viaductFinishKey('Asphalte humide'),null);
 for(const steel of [false,true])for(const x of [0,1,71,191])for(const y of [0,37,110,191])
  assert.equal(viaductGrain(x,y,192,steel),viaductGrain(x-192,y+192,192,steel));
 assert.notEqual(viaductGrain(12,21),viaductGrain(12,21,192,true));
});
test('les lampadaires et coffrets restent sur leurs ancrages d’origine',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/carrefour-viaduc.glb',import.meta.url));
 assert.ok(b.length<880000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 let satin,tr=0;
 scene.traverse(o=>{if(o.isMesh){
  if(o.material.name.includes('inox satiné'))satin=o;
  tr+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 }});
 assert.ok(satin&&satin.material.metalness>.74&&satin.material.roughness<.36);
 assert.ok(tr<65000,tr);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(satin,true);
 assert.ok(ray([64.20,.85,-91.5],[0,0,-1],.6).length,'face du coffret');
 assert.ok(ray([58.2,4.40,-88.59],[0,1,0],.42).length,'corps de lampe');
 const space=ray([65.55,1.63,-90.32],[1,0,0],5);
 assert.equal(space.length,0,'pas de nouvelle gêne dans le passage');
});
