import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {START,OPENING,canOccupy,moveStation,stepStation} from '../dist/m01bis-world.js';
import {logFor} from '../dist/m01-extension-story.js';

test('AEGIS new GLB matches courtyard floor, wall and service door',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/aegis07-initial.glb',import.meta.url));
 assert.ok(b.length<455000);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const cast=(x,y,z,dx,dy,dz,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(scene,true);
 assert.ok(cast(0,1.68,6,0,-1,0,1.7).length);
 assert.ok(cast(0,1.68,-4,0,-1,0,1.7).length);
 assert.equal(cast(0,1.68,6,0,0,-1,6).length,0);
 assert.ok(cast(-4,1.68,6,0,0,-1,6).length);
 assert.ok(cast(-12.25,1.35,16.0,0,0,-1,4).length);
 assert.equal(canOccupy(-12.25,12.4),false);
 assert.equal(canOccupy(-10.2,12.4),true);
});
test('new collision map reaches service door, journal and locker for both heroes',()=>{
  const move=(p,x,z)=>{moveStation(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));};
  for(const hero of ['ghju','lylu']){
   const p={...START};move(p,0,6);assert.equal(stepStation(0,p),0);
   move(p,0,-1.92);let stage=stepStation(0,p);assert.equal(stage,1);
   move(p,-5,-1.92);move(p,-7.42,-9.41);assert.ok(logFor('main-courante',hero).lines.length);
   stage=stepStation(stage,p,true);assert.equal(stage,2);
   move(p,-7,-2.14);move(p,0,-2.14);move(p,7,-2.14);move(p,13.2,-7.1);move(p,13.2,-10.0);move(p,11.0,-11.13);
   assert.ok(logFor('casier',hero).lines.length);assert.equal(stepStation(stage,p,true),3);
   assert.equal(OPENING[3].id,'lot1');
  }
  assert.equal(canOccupy(4,2.8),false);assert.equal(canOccupy(0,2.8),true);
});
