import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Raycaster,Vector3} from '../dist/vendor/three.module.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';

test('le mur rampant laisse le faisceau ferroviaire libre et borne le niveau sans mur de collision nouveau',async()=>{
  const bytes=readFileSync(new URL('../dist/assets/m03-reconstruction/perimetre.glb',import.meta.url));
  assert.ok(bytes.length<430_000,'budget réseau de la bordure');
  const doc=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const root=doc.scene;root.updateMatrixWorld(true);
  let faces=0,meshes=0;
  root.traverse(o=>{if(o.isMesh){meshes++;faces+=o.geometry.index.count/3;assert.ok(o.geometry.getAttribute('color'));}});
  assert.ok(faces<30_000&&meshes<=105);
  const hits=(x,y,z,dx,dz,max)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,0,dz),0,max).intersectObject(root,true);
  for(const x0 of [-11.6,-5.35,4.76])for(const x of [x0-1.3,x0,x0+1.3])
    for(const y of [.25,1.73,3.5,4.4])assert.equal(hits(x,y,-224,0,-1,18).length,0,'rails traversables');
  for(const z of [-2,-32,-80,-144,-198]){
    for(const [x,dx] of [[-52,-1],[55,1]]){
      const results=hits(x,1.72,z,dx,0,4);
      assert.ok(results.length&&results[0].distance>1,'parement visible après la limite de jeu');
    }
  }
});
