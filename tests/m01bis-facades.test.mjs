import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation} from '../dist/m01bis-world.js';
async function mesh(name,max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+name+'.glb',import.meta.url));
 assert.ok(b.length<max,`${name}: ${b.length} bytes`);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 let texturedMasonry=0;
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.name.startsWith('Brique'))return;
  const uv=o.geometry.getAttribute('uv');
  assert.ok(uv&&Array.from(uv.array).some(q=>Math.abs(q)>4),'géométrie de brique : conserver les UV métriques des textures chargées par le moteur');
  texturedMasonry++;
 });
 assert.ok(texturedMasonry>0);
 return scene;
}
function ray(scene,point,dir,far=3){
 return new T.Raycaster(new T.Vector3(...point),new T.Vector3(...dir),0,far).intersectObject(scene,true);
}
test('real glazing lies behind the rescue street facade and the dispatch has its own bays',async()=>{
 const street=await mesh('quartier-secours',750000);
 const direction=[0,0,1];
 const pane=ray(street,[31.71,4,-35.62],direction)[0];
 const wall=ray(street,[32.51,4,-35.62],direction)[0];
 assert.ok(pane&&wall&&pane.distance-wall.distance>.15,[pane?.distance,wall?.distance]);
 const dispatch=ray(street,[27.63,9.04,-48.91],[0,0,-1])[0];
 assert.ok(dispatch?.object.material.name.includes('vitrage'),dispatch?.object.material.name);
 assert.deepEqual(ray(street,[27.93,1.58,-48.31],[0,0,-1],.86),[]);
 assert.ok(street.children.some(n=>n.name.startsWith('Quartier04_Porte_G')));
 assert.ok(street.children.some(n=>n.name.startsWith('Quartier04_Porte_D')));
});
test('viaduct storefronts have recesses, closed doors and separate grounded architectural masses',async()=>{
 const bridge=await mesh('carrefour-viaduc',880000);
 const pane=ray(bridge,[59.89,4.0,-96.89],[0,0,-1])[0];
 const pier=ray(bridge,[61.03,4.0,-96.89],[0,0,-1])[0];
 assert.ok(pane&&pier&&pane.distance-pier.distance>.15,[pane?.distance,pier?.distance]);
 for(const x of [57.22,62.46,69.44,76.76,82.66]){
  assert.ok(ray(bridge,[x,.42,-75.12],[0,0,1],2).length,x);
 }
 assert.ok(bridge.children.some(n=>n.name.startsWith('Sas08_')));
});
test('campaign approaches are unchanged inside the revised streets',()=>{
 const f=Array(10).fill(true);
 for(const [a,b] of [
  [[27.91,-47.48],[27.91,-53.6]], [[51.15,-87.29],[56.91,-87.29]],
  [[83.65,-92.35],[108,-92.35]],
 ]){
  assert.ok(canOccupy(...a,.29,...f));
  const p={x:a[0],z:a[1]};moveStation(p,b[0]-p.x,b[1]-p.z,...f);
  assert.ok(Math.hypot(p.x-b[0],p.z-b[1])<.15,JSON.stringify(p));
 }
});
