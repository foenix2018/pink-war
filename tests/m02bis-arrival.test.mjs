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

test('les équipements fixes n’occupent ni le seuil ni l’axe du couloir, et le voyant suit le vantail',async()=>{
 const {attachM02ArrivalFitout}=await import('../dist/m02bis-arrival-fitout.js');
 const parent=new T.Group(),fit=attachM02ArrivalFitout(T,parent);
 assert.equal(fit.group.parent,parent);
 assert.ok(fit.group.children.length<=13,'géométrie regroupée pour limiter les appels de rendu');
 const lens=fit.group.children.filter(o=>o.material.emissive.getHex()===0xe3752c);
 assert.equal(lens.length,2);
 fit.setGate(.9);assert.equal(lens[0].material.emissive.getHex(),0xe3752c);
 fit.setGate(1);assert.equal(lens[0].material.emissive.getHex(),0x4ab67d);
 fit.setGate(0);assert.equal(lens[0].material.emissive.getHex(),0xe3752c);
 parent.updateMatrixWorld(true);
 for(const y of [.08,.32,1.08,1.68,2.32])for(const z of [90.82,91.46,92,92.6,93.18]){
  assert.equal(new T.Raycaster(new T.Vector3(45,y,z),new T.Vector3(-1,0,0),0,25).intersectObject(fit.group,true).length,0,[y,z]);
 }
 for(const x of [25.64,32.11,35.6,39.51]){
  const ray=new T.Raycaster(new T.Vector3(x,2.38,93.25),new T.Vector3(0,0,1),0,.64);
  assert.ok(ray.intersectObject(fit.group,true).length,'conduite et fixation visibles à '+x);
 }
});

test('le dispensaire conserve un sol affleurant sans carrelage et un registre physique au point de lecture',async()=>{
 const data=readFileSync(new URL('../dist/assets/m02bis/arrivee-bas-niveaux.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 scene.updateMatrixWorld(true);
 const below=(x,y,z,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,-1,0),0,far).intersectObject(scene,true)[0];
 for(const [x,z] of [[20,89.58],[20,88.6],[20,85.0],[22,84.43],[24.6,84.42]]){
  assert.ok(canOccupy(x,z,true),[x,z]);
  const floor=below(x,.25,z,.52);
  assert.ok(floor&&Math.abs(floor.point.y)<.022,[x,z]);
  assert.match(floor.object.material.name,/Résine minérale/);
 }
 assert.ok(canRead({x:22,z:84.43}));
 assert.match(below(22.11,1.3,83.8,.6)?.object.material.name??'',/Papier plié/);
 for(const [x,z] of [[14.46,82.08],[18.86,82.08],[25.80,87.6]]){
  assert.match(below(x,1.43,z,.86)?.object.material.name??'',/Drap plié|Couture/);
 }
});
