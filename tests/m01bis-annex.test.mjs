import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation,stepStation,ANNEX_LOG} from '../dist/m01bis-world.js';
async function mesh(file, max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
test('annex door stays solid during loading; continuous playable route and archive',()=>{
 const p={x:27.65,z:-47.98};
 assert.equal(stepStation(8,p,true),9);
 moveStation(p,0,-12,true,true,false);
 assert.ok(p.z>-49.70&&p.z<-49);
 function go(x,z){moveStation(p,x-p.x,z-p.z,true,true,true);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));}
 go(27.93,-54.4);assert.equal(stepStation(9,p),10);
 go(24.85,-54.60);assert.equal(stepStation(10,p,true),11);
 go(27.93,-54.60);go(27.93,-62.99);go(27.93,-47.98);
 assert.ok(ANNEX_LOG.lines.length>1);
 for(const [x,z] of [[23.2,-52.5],[24.32,-55.38],[32.22,-56.77],[21.72,-58.56],[28.14,-63.64],[27.93,-64.25]]){
  assert.equal(canOccupy(x,z,.29,true,true,true),false,[x,z]);
 }
});
test('annex GLB spans the threshold to the ward; exterior portal has moving leaves but no fixed wall',async()=>{
 const hall=await mesh('annexe-medicale',345000);
 const street=await mesh('quartier-secours',455000);
 const leaves=street.children.filter(o=>/^Quartier04_Porte_[GD]/.test(o.name));
 assert.equal(leaves.length,4);
 for(const x of [25.32,27.93,29.9]){
  const ray=new T.Raycaster(new T.Vector3(x,1.68,-49.67),new T.Vector3(0,0,-1),0,3.0);
  assert.ok(ray.intersectObject(street,true).every(i=>leaves.includes(i.object)||leaves.includes(i.object.parent)),JSON.stringify([x,ray.intersectObject(street,true).map(i=>[i.object.name,i.point.toArray()])]));
 }
 for(const z of [-49.15,-50.7,-52.96,-54.4,-59.4,-63.04]){
  const above=new T.Vector3(27.93,1.68,z);
  assert.ok(new T.Raycaster(above,new T.Vector3(0,-1,0),0,1.69).intersectObject(hall,true).length,z);
 }
 assert.ok(hall.children.length<27);
});
