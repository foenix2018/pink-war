import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {START,REGISTER,canOccupy,canRead,step,move} from '../dist/m02bis-world.js';
import {LIFT_START,INTERACTIONS} from '../dist/m02-extension-layout.js';
test('lift and register use campaign coordinates without changing campaign state',()=>{
 assert.deepEqual([START.x,START.z,START.yaw],[LIFT_START.x,LIFT_START.z,LIFT_START.yaw]);
 const r=INTERACTIONS.find(i=>i.id==='registre-soins');
 assert.equal(REGISTER.x,r.x);assert.ok(Math.abs(REGISTER.z-r.z)<.10);
});
test('arrival, gate, corridor, clinic and register follow an unbroken walkable path',()=>{
 const p={...START};move(p,-5,0,false);assert.ok(p.x>40);
 const go=(x,z)=>{move(p,x-p.x,z-p.z,true);assert.ok(Math.hypot(p.x-x,p.z-z)<.03,JSON.stringify(p));};
 go(37,92);assert.equal(step(0,p),1);
 go(20,92);go(20,88.9);assert.equal(step(1,p),2);
 go(20,84.43);go(22,84.43);assert.ok(canRead(p));
 assert.equal(canOccupy(22,83.62,true),false);
 assert.equal(canOccupy(14.46,87.17,true),false);
 for(const [x,z] of [[15,90.01],[10,92],[28.01,85],[43,96.1],[20,79.8]])assert.ok(!canOccupy(x,z,true));
});
test('exported Blender GLB has real floor, door opening and detail within loading budget',async ()=>{
 const data=readFileSync(new URL('../dist/assets/m02bis/arrivee-bas-niveaux.glb',import.meta.url));
 assert.ok(data.length<700000);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[43,92],[40.04,92],[28,92],[20,90],[20,87],[22,84.43]]){
  assert.ok(ray([x,.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.04),[x,z]);
 }
 const closed=ray([41.9,1.3,91.68],[-1,0,0],3.7);
 assert.ok(closed.some(i=>i.object.name.startsWith('LiftLeaf_')||i.object.parent.name.startsWith('LiftLeaf_')));
 for(const g of scene.children.filter(g=>g.name.startsWith('LiftLeaf_')))g.position.y+=2.68;
 scene.updateMatrixWorld(true);
 assert.equal(ray([41.9,1.32,91.68],[-1,0,0],3.7).length,0);
 assert.equal(ray([20,1.32,91.4],[0,0,-1],2.7).length,0);
 assert.ok(ray([15,1.32,91.4],[0,0,-1],2.7).length);
});
