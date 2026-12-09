import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation,stepStation,VIADUCT_WRECK} from '../dist/m01bis-world.js';
async function mesh(file,max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
const route=[[48,-87.32],[56.82,-87.32],[58.05,-88.5],[63.2,-90.32],[65.55,-90.32],[65.55,-91.14],[74.1,-91.14],[74.1,-94.96],[79.81,-94.96],[83.32,-92.15]];
test('carrefour connected at grade, with gated entry and route around the optical relay',()=>{
 const p={x:49.92,z:-87.32};let stage=14;
 moveStation(p,8,0,true,true,true,true,false);
 assert.ok(p.x<52.49);
 function go(x,z){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
  stage=stepStation(stage,p);
 }
 route.forEach(([x,z])=>go(x,z));assert.equal(stage,16);
 for(const [x,z] of [[53,-83],[74.4,-86.12],[68.5,-93.32],[66.5,-94.55],[86,-91],[61,-97.8]])assert.equal(canOccupy(x,z,.29,true,true,true,true,true),false,[x,z]);
 assert.equal(VIADUCT_WRECK.asset,'wrecked-sedan');
 route.slice().reverse().concat([[45,-86.5]]).forEach(([x,z])=>go(x,z));
});
test('viaduct GLB has solid deck over open lanes and a continuous drivable floor',async()=>{
 const street=await mesh('boutique-ouest',940000),site=await mesh('carrefour-viaduc',790000);
 const gate=street.children.filter(o=>/^Sas07_/.test(o.name));assert.ok(gate.length>=2);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 const atGate=ray([51.8,1.66,-87.32],[1,0,0],2.20).intersectObject(street,true);
 assert.ok(atGate.length&&atGate.every(i=>gate.includes(i.object)||gate.includes(i.object.parent)));
 for(const [x,z] of [[52.8,-87.32],[54.5,-87.32],[56.6,-87.32],[62.1,-87.32],[75.2,-93],[82.4,-92]]){
  assert.ok(ray([x,1.68,z],[0,-1,0],1.70).intersectObject(site,true).length,[x,z]);
 }
 assert.ok(ray([64.8,1.68,-94.3],[0,1,0],10).intersectObject(site,true).length);
});
