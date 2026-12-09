import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation,stepStation,terraceHeight} from '../dist/m01bis-world.js';
async function mesh(file,max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
const route=[[87.2,-92.35],[96.4,-92.35],[107.6,-92.35],[115.7,-92.35],[115.72,-97.21]];
test('A3 uses a continuous guarded climb and a physical terminal behind the cabin opening',()=>{
 const p={x:83.32,z:-92.35};let stage=16;
 moveStation(p,8,0,true,true,true,true,true,false);
 assert.ok(p.x<85.39);
 function go(x,z){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
  stage=stepStation(stage,p);
 }
 route.forEach(([x,z])=>go(x,z));assert.equal(stage,17);
 assert.equal(stepStation(stage,p,true),18);
 for(const [x,z] of [[85.6,-88],[96.3,-94.5],[112.15,-95.31],[121.55,-95.25],[115.72,-98.01],[122,-86.05],[126.15,-88.8]])assert.equal(canOccupy(x,z,.29,true,true,true,true,true,true),false,[x,z]);
 route.slice().reverse().concat([[83.32,-92.15]]).forEach(([x,z])=>go(x,z));
});
test('visible ramp inclines exactly with the camera floor height and reaches the deck',async()=>{
 const street=await mesh('carrefour-viaduc',795000),site=await mesh('terrasse-a3',490000);
 const gate=street.children.filter(o=>/^Sas08_/.test(o.name));assert.ok(gate.length>=2);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 const atGate=ray([84.2,1.66,-92.35],[1,0,0],2.20).intersectObject(street,true);
 assert.ok(atGate.length&&atGate.every(i=>gate.includes(i.object)||gate.includes(i.object.parent)));
 for(const x of [85.22,86.4,87.6,92.9,100.8,106.4,108.1,114.4,125.0]){
  const y=terraceHeight(x);
  const hits=ray([x,y+.3,-92.29],[0,-1,0],.48).intersectObject(site,true);
  assert.ok(hits.some(i=>Math.abs(i.point.y-y)<.018),[x,y]);
 }
});
