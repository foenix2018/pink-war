import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {moveStation,stepStation} from '../dist/m01bis-world.js';
import {removeOldArchiveCanopy} from '../dist/m01bis-archives-porch.js';
async function archives(){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 async function model(name,max){
  const b=readFileSync(new URL('../dist/assets/m01bis/'+name,import.meta.url));
  assert.ok(b.length<max,b.length);
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  return scene;
 }
 const [base,front]=await Promise.all([model('archives-vegetales.glb',1590000),model('archives-porche-detail.glb',80000)]);
 const retired=removeOldArchiveCanopy(T,base);
 assert.ok(retired>=12&&retired<200,retired);
 assert.equal(removeOldArchiveCanopy(T,base),0);
 base.add(front);base.updateMatrixWorld(true);return base;
}
const hits=(scene,p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
test('the stone arch has depth and the new gable carries actual glazed panes to the first rib',async()=>{
 const model=await archives();
 const stone=hits(model,[118.55,4.244,-66.35],[0,0,1],1.22);
 assert.ok(stone.length&&stone[0].point.z<-65.8);
 assert.ok(stone.some(h=>h.point.z>-65.54));
 assert.ok(hits(model,[118.55,4.66,-66.24],[0,0,1],1.0).some(h=>h.point.z<-65.50));
 for(const x of [115.64,117.32,118.88,123.39]){
  const h=hits(model,[x,6.40,-66.24],[0,0,1],1.0).find(h=>h.object.material.name.includes('Verrière ancienne'));
  assert.ok(h,[x]);assert.ok(h.point.z>-65.61&&h.point.z<-65.41);
 }
 const member=hits(model,[118.40,6.1,-66.24],[0,0,1],1.0)[0];
 assert.ok(member&&!member.object.material.transparent);
});
test('new porche never blocks the original glass leaves or the approach to the archive register',async()=>{
 const model=await archives();
 const leaves=model.children.filter(o=>/^Porte09[GD]_/.test(o.name));
 assert.ok(leaves.length>=4);
 for(const x of [117.63,118.28,119.27]){
  const closed=hits(model,[x,1.58,-66.28],[0,0,1],1.3);
  assert.ok(closed.length);assert.ok(closed.every(h=>leaves.includes(h.object)||leaves.includes(h.object.parent)),x);
 }
 for(const o of leaves)o.position.x+=(o.name.startsWith('Porte09G_')?-1:1)*1.50;
 model.updateMatrixWorld(true);
 assert.deepEqual(hits(model,[118.56,1.58,-66.28],[0,0,1],1.43),[]);
 const flags=Array(10).fill(true),p={x:119.22,z:-66.19};
 assert.equal(stepStation(19,p,true),20);
 moveStation(p,0,2.13,...flags);assert.ok(p.z>-64.15);
 moveStation(p,0,-2.13,...flags);assert.ok(Math.abs(p.z+66.19)<.05);
});
