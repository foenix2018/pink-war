import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {moveStation,stepStation} from '../dist/m01bis-world.js';
async function ilot(){
 const b=readFileSync(new URL('../dist/assets/m01bis/boutique-ouest.glb',import.meta.url));
 assert.ok(b.length<940000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
const hits=(scene,p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
test('damaged rooms retain wood/stone relief and visible inner partitions behind the street boundary',async()=>{
 const model=await ilot();
 const walls=[];
 model.traverse(o=>{if(o.isMesh&&o.material.name.includes('ancien enduit'))walls.push({mesh:o,box:new T.Box3().setFromObject(o,true)});});
 assert.equal(walls.length,4);
 for(const {box,mesh} of walls){
  assert.ok(box.max.z<-98&&box.min.y>2.57&&box.max.y>6.70,mesh.material.name);
  assert.ok(box.max.z-box.min.z>1.5,'cloisons en profondeur');
 }
 for(const x of [22.03,26.01,30.77,34.07]){
  const front=hits(model,[x,8.85,-89.2],[0,0,-1],14);
  assert.ok(front.some(h=>h.point.z<-96.45),x);
 }
});
test('junction has a supported frame and step-flat sill without sealing the lifting gate',async()=>{
 const model=await ilot();
 const frame=hits(model,[51.92,.31,-89.04],[1,0,0],1.22);
 assert.ok(frame.length&&frame[0].point.x<52.65);
 const threshold=hits(model,[53.04,.21,-87.32],[0,-1,0],.30);
 assert.ok(threshold.length&&threshold[0].point.y<.042&&threshold[0].point.y>=0.02);
 const gate=model.children.filter(o=>/^Sas07_/.test(o.name));assert.ok(gate.length);
 assert.ok(hits(model,[51.98,1.67,-87.32],[1,0,0],1.7).length);
 for(const part of gate)part.position.y+=3.45;
 model.updateMatrixWorld(true);
 assert.deepEqual(hits(model,[51.98,1.67,-87.32],[1,0,0],1.7),[]);
 const p={x:49.96,z:-87.32};moveStation(p,6.1,0,true,true,true,true,false);
 assert.ok(p.x<52.49);moveStation(p,56.35-p.x,0,true,true,true,true,true);
 assert.ok(p.x>55.70);assert.equal(stepStation(14,p),15);
 moveStation(p,49.96-p.x,0,true,true,true,true,true);assert.ok(Math.abs(p.x-49.96)<.05);
});
