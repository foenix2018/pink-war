import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {greenhouseSlabGrain} from '../dist/m01bis-greenhouse-finish.js';

test('le grain du sol de serre raccorde sans quadrillage',()=>{
 for(const y of [0,20,91,191])for(const x of [0,31,90,191])
  assert.deepEqual(greenhouseSlabGrain(x,y),greenhouseSlabGrain(x+192,y-192));
 const p=greenhouseSlabGrain(31,35);
 assert.ok(p.rough>.80&&p.rough<.91);
});
test('les équipements de serre restent dans leurs emprises et le pupitre suit la cabine',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/grande-serre.glb',import.meta.url));
 assert.ok(b.length<1450000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 let slab,metal,command,total=0;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  total+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  const n=o.material.name;
  if(n.includes('béton gris lavé des dalles'))slab=o;
  if(n.includes('inoxydable de service')&&/^Serre10_/.test(o.parent.name))metal=o;
  if(n.includes('inoxydable de service')&&/^Cabine10_/.test(o.parent.name))command=o;
 });
 assert.ok(total<85000,total);
 assert.ok(slab&&metal&&command&&metal.material.metalness>.70);
 const ray=(p,d,far,o)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(o,true);
 assert.ok(ray([118.90,1.8,-32.19],[0,-1,0],1.81,slab).length,'dalle accessible');
 assert.ok(ray([116.45,7.6,-17.72],[0,-1,0],1.6,metal).length,'axe du treuil au-dessus du passage');
 assert.ok(ray([114.94,1.122,-16.02],[0,0,1],.41,command).length,'pupitre fixé');
});
