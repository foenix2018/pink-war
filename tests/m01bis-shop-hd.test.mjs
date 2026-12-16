import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';

test('la boutique HD contient deux portes vitrées, sans faces transparentes empilées',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/boutique-ouest.glb',import.meta.url));
 assert.ok(b.length<980000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 let pane,steel,screen;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const n=o.material.name.replaceAll('_',' ');
  if(n.startsWith('Boutique · verre transparent'))pane=o;
  if(n.startsWith('Boutique · inox satiné'))steel=o;
  if(n.startsWith('Boutique · écran fumé'))screen=o;
 });
 assert.ok(pane&&steel&&screen);
 assert.equal(pane.material.transparent,true);
 assert.ok(pane.material.opacity>.1&&pane.material.opacity<.25&&pane.material.roughness<.18);
 assert.ok(steel.material.metalness>.73&&steel.material.roughness<.38);
 for(const x of [23.38,24.64]){
  const hit=new T.Raycaster(new T.Vector3(x,1.3,-72.9),new T.Vector3(0,0,-1),0,1.2).intersectObject(pane,true);
  assert.equal(hit.length,1,JSON.stringify(hit.map(h=>h.point.toArray())));
  assert.ok(Math.abs(hit[0].point.z+73.671)<.01);
 }
 const bounds=new T.Box3().setFromObject(screen);
 assert.ok(bounds.min.x>24&&bounds.max.x<24.51&&bounds.min.y>1.3&&bounds.max.y<1.66);
});
