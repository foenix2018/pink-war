import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {canOccupy,moveStation,stepStation} from '../dist/m01bis-world.js';
async function mesh(file, max){
 const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
 assert.ok(b.length<max,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);return scene;
}
const route=[[28.14,-70.1],[28.14,-77.7],[36.8,-80.2],[38.6,-86.5],[43.1,-86.5]];
test('wet street accessible without jumps or teleport; unopened west door and perimeter stay solid',()=>{
 const p={x:28.14,z:-62.18};let stage=11;
 moveStation(p,0,-5,true,true,true,false);
 assert.ok(p.z>-63.29);
 function go(x,z){
  moveStation(p,x-p.x,z-p.z,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
  stage=stepStation(stage,p);
 }
 route.forEach(([x,z])=>go(x,z));
 assert.equal(stage,14);
 for(const [x,z] of [[24,-63.9],[34.6,-73],[30.94,-73.63],[30.9,-82.5],[14,-87],[53,-89],[26,-94.5]]){
   assert.equal(canOccupy(x,z,.29,true,true,true,true),false,[x,z]);
 }
 for(const [x,z] of route.slice().reverse().concat([[28.14,-62.18]]))go(x,z);
 assert.equal(stage,14);
});
test('west GLB has lined storefront, continuous pavement and no gap from ward to street',async()=>{
 const ward=await mesh('annexe-medicale',475000),site=await mesh('boutique-ouest',980000);
 const doors=ward.children.filter(o=>/^Annexe05_Ouest_[GD]/.test(o.name));
 assert.equal(doors.length,4);
 function ray(p,d,f){return new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,f);}
 const entrance=ray([28.15,1.66,-62.42],[0,0,-1],1.7).intersectObject(ward,true);
 assert.ok(entrance.some(i=>doors.includes(i.object)||doors.includes(i.object.parent)));
 assert.ok(entrance.every(i=>doors.includes(i.object)||doors.includes(i.object.parent)));
 for(const z of [-63.75,-64.23,-66.32,-71.14,-76.02,-76.43,-79.2,-85.58,-89.66]){
  assert.ok(ray([28.14,1.68,z],[0,-1,0],1.70).intersectObject(site,true).length,z);
 }
 assert.equal(ray([28.15,1.66,-74.55],[0,0,-1],6.1).intersectObject(site,true).length,0);
 assert.ok(ray([32.95,.36,-75.1],[0,0,-1],2).intersectObject(site,true).length);
 assert.ok(site.children.some(o=>o.name.startsWith('Horizon06_')));
 assert.ok(site.children.length<=73);
});
