import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation,stepStation,archiveGround,archiveSeconds,ARCHIVE_COPY_DURATION,ARCHIVE_COPY_STAGE} from '../dist/m01bis-world.js';
async function mesh(file,max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
test('real descent and manual archive gate lead to the journal and VEILLE-4 terminal',()=>{
 const p={x:118.55,z:-87.78};let stage=18;
 moveStation(p,0,9,true,true,true,true,true,true,false,false);
 assert.ok(p.z<-86.2);
 function go(x,z,door=stage>=20){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true,true,true,door);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
  stage=stepStation(stage,p);
 }
 go(118.55,-76.13);go(118.55,-66.43);assert.equal(stage,19);
 moveStation(p,0,5,true,true,true,true,true,true,true,false);
 assert.ok(p.z<-65.55);
 go(119.45,-66.03);stage=stepStation(stage,p,true);assert.equal(stage,20);
 go(118.55,-64.49);go(118.55,-60.79);go(122.17,-60.79);
 stage=stepStation(stage,p,true);assert.equal(stage,21);
 go(119.17,-60.79);go(119.17,-47.18);go(115.67,-46.52);go(115.67,-45.77);
 assert.equal(stage,21);stage=stepStation(stage,p,true);assert.equal(stage,ARCHIVE_COPY_STAGE);
 for(const [x,z] of [[122,-80],[122.94,-59.7],[112.31,-55.76],[115.81,-44.67],[119.15,-41.43]])
  assert.equal(canOccupy(x,z,.29,true,true,true,true,true,true,true,true),false,[x,z]);
});
test('archive height agrees with every sloped mesh section and signed railing side',async()=>{
 const terrace=await mesh('terrasse-a3',515000),site=await mesh('archives-vegetales',1590000);
 const gates=terrace.children.filter(o=>/^Sas09_/.test(o.name));assert.ok(gates.length>=2);
 const leaves=site.children.filter(o=>/^Porte09[GD]_/.test(o.name));assert.ok(leaves.length>=4);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 const atGate=ray([118.55,5.63,-86.91],[0,0,1],1.87).intersectObject(terrace,true);
 assert.ok(atGate.length&&atGate.every(i=>gates.includes(i.object)||gates.includes(i.object.parent)));
 for(const z of [-86.12,-84.08,-79.24,-74.18,-71.1,-66.13,-65.42,-61.77,-53.91,-42.86]){
  const y=archiveGround(z);
  const hits=ray([118.55,y+.31,z],[0,-1,0],.51).intersectObject(site,true);
  assert.ok(hits.some(i=>Math.abs(i.point.y-y)<.035),[z,y]);
 }
});
test('VEILLE-4 takes 75 active seconds and never needs proximity or drops below zero',()=>{
 assert.equal(ARCHIVE_COPY_DURATION,75);
 let left=archiveSeconds(75,41.25);assert.equal(left,33.75);
 assert.equal(archiveSeconds(left,-13),33.75);assert.equal(archiveSeconds(left,34),0);
});
