import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy} from '../dist/m01bis-world.js';
import {annexLinenPixel} from '../dist/m01bis-annex-wear.js';
test('annexe HD : matériaux PBR, emprises inchangées et mécanismes visibles',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/annexe-medicale.glb',import.meta.url));
 assert.ok(b.length<475000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 let metal, composite, tris=0;
 scene.traverse(o=>{
  if(!o.isMesh)return;
  tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  const n=o.material.name.replaceAll('_',' ');
  if(n.startsWith('Inox de soin satiné'))metal=o;
  if(n.startsWith('Composite médical gris ardoise'))composite=o;
 });
 assert.ok(metal&&composite&&metal.material.metalness>.77&&metal.material.roughness<.36);
 assert.ok(tris<33500,tris);
 assert.equal(scene.children.filter(o=>/^Annexe05_Ouest_[GD]/.test(o.name)).length,4);
 const ray=(point,dir,far)=>new T.Raycaster(new T.Vector3(...point),new T.Vector3(...dir),0,far).intersectObject(scene,true);
 assert.ok(ray([25.12,1.6,-55.47],[0,-1,0],.52).length,'mallette sur son comptoir');
 assert.ok(ray([32.22,1.35,-56.77],[0,-1,0],.82).length,'matelas avec sommier');
 assert.ok(ray([32,1.95,-56.95],[0,1,0],.88).length,'optique de la lampe sous le plafond');
});
test('le couloir d’admission et la sortie restent traversables',()=>{
 const flags=Array(10).fill(true);
 for(let z=-51.0;z>-63.55;z-=.12)assert.ok(canOccupy(27.93,z,.35,...flags),z);
});
test('le tissu raccorde sur les bords, avec un grain discret et sans damier',()=>{
 for(const y of [0,48,96,182])for(const x of [0,27,83,191])
  assert.deepEqual(annexLinenPixel(x,y),annexLinenPixel(x+192,y+192));
 for(const y of [7,41,98])for(let x=0;x<191;x++)
  assert.ok(Math.abs(annexLinenPixel(x,y)[0]-annexLinenPixel(x+1,y)[0])<8);
});
