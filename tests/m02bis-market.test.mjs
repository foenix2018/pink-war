import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {CRANK,canOccupy,near,move,step} from '../dist/m02bis-world.js';
import {HOLDS,INTERACTIONS} from '../dist/m02-extension-layout.js';
test('the market is stage gated, west entrance and exit preserve physical obstacles',()=>{
 assert.equal(HOLDS.grille,25);
 const o=INTERACTIONS.find(i=>i.id==='manivelle');assert.deepEqual([o.x,o.z],[CRANK.x,CRANK.z]);
 const p={x:13.0,z:92};move(p,-4,0,true,true,false);assert.ok(p.x>12);
 move(p,-5,0,true,true,true);assert.ok(p.x<11.38);assert.equal(step(6,p),7);
 assert.ok(!canOccupy(-12.55,91.89,true,.27,true,true));
 assert.ok(!canOccupy(0,79.18,true,.27,true,true,false));
 assert.ok(canOccupy(0,79.18,true,.27,true,true,true));
 assert.ok(near({x:4.6,z:82.40},CRANK));
});
test('new hallway and market meshes align with walkable floor and a moving grille',async()=>{
 const load=async file=>{const b=readFileSync(new URL('../dist/assets/m02bis/'+file+'.glb',import.meta.url));assert.ok(b.length<1000000);const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');scene.updateMatrixWorld(true);return scene;};
 const [home,market]=await Promise.all([load('arrivee-bas-niveaux'),load('marche-couvert')]);
 const door=home.children.filter(o=>o.name.startsWith('MarketEntry_')),gate=market.children.filter(o=>o.name.startsWith('MarketExit_'));
 assert.ok(door.length&&gate.length);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
 assert.ok(ray([13.57,1.3,92],[-1,0,0],4).intersectObjects(door,true).length);
 assert.ok(ray([0,1.89,81.29],[0,0,-1],2.42).intersectObjects(gate,true).length);
 for(const o of gate)o.position.y+=3.16;
 for(const o of door)o.position.y+=2.86;
 home.updateMatrixWorld(true);market.updateMatrixWorld(true);
 assert.equal(ray([13.57,1.3,92],[-1,0,0],4).intersectObjects([home,market],true).length,0);
 assert.equal(ray([0,1.89,81.29],[0,0,-1],2.42).intersectObjects([home,market],true).length,0);
 for(const [x,z] of [[13,92],[12.02,92],[11.52,92],[0,80.03],[0,79.4]])assert.ok(ray([x,.32,z],[0,-1,0],.49).intersectObjects([home,market],true).some(i=>Math.abs(i.point.y)<.04),[x,z]);
});

test('the actual market wheel has a separate pivot and follows the original 25-second hold',async()=>{
 const {marketWheelAngle,mountMarketWheel}=await import('../dist/m02bis-market-detail.js');
 const b=readFileSync(new URL('../dist/assets/m02bis/marche-couvert.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const before=new T.Box3().setFromObject(scene);
 const wheel=mountMarketWheel(T,scene);
 assert.ok(wheel?.children.length>=2);
 assert.deepEqual(wheel.position.toArray(),[4.60,1.18,81.544]);
 assert.ok(before.min.distanceTo(new T.Box3().setFromObject(scene).min)<.00001);
 const handle=wheel.children.find(o=>o.name.includes('Caoutchouc'));
 const centre=()=>new T.Box3().setFromObject(handle).getCenter(new T.Vector3());
 const origin=centre();
 wheel.rotation.z=marketWheelAngle({name:'grille',remaining:19,total:25},8);
 scene.updateMatrixWorld(true);
 assert.ok(centre().distanceTo(origin)>.20);
 assert.equal(marketWheelAngle(null,8),0);
 assert.equal(marketWheelAngle({name:'quai',remaining:10,total:50},8),0);
 assert.equal(marketWheelAngle(null,9),-6*Math.PI);
});

test('le nouveau seuil ne rétrécit pas le passage et masque le jour du linteau',async()=>{
 const {attachMarketJunction}=await import('../dist/m02bis-market-junction.js');
 const model=new T.Group();
 const junction=attachMarketJunction(T,model);model.updateMatrixWorld(true);
 assert.ok(junction.group.children.length<=13);
 for(const z of [90.69,91.08,92,92.88,93.22])for(const y of [.072,.45,1.35,1.85,2.31]){
  const ray=new T.Raycaster(new T.Vector3(14,y,z),new T.Vector3(-1,0,0),0,4.36);
  assert.equal(ray.intersectObject(junction.group,true).length,0,[y,z]);
 }
 for(const z of [89.65,89.79,89.93])for(const y of [3.22,4.68,6.25]){
  const ray=new T.Raycaster(new T.Vector3(10.3,y,z),new T.Vector3(1,0,0),0,3.3);
  assert.ok(ray.intersectObject(junction.group,true).length,[y,z]);
 }
 for(const [gate,loaded,expected] of [[0,false,'closed'],[1,false,'closed'],[.93,true,'opening'],[.97,true,'open'],[0,true,'closed']]){
  junction.setGate(gate,loaded);assert.equal(junction.phase,expected);
 }
});

test('les tissus d’étals rejoignent leurs armatures sans rabaisser le passage et les joints sont affleurants',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/marche-couvert.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[-13.81,82.51],[-5.30,95.43]]){
  const canvas=ray([x,3,z],[0,-1,0],.85).find(hit=>hit.object.material.name.includes('Toile de stand'));
  assert.ok(canvas&&canvas.point.y>2.2&&canvas.point.y<2.5);
  const bench=ray([x,1.52,z+(z<89?.32:-.32)],[0,-1,0],.58);
  assert.ok(bench.some(hit=>hit.object.material.name.includes('acier patiné des comptoirs')));
 }
 const cut=ray([-9.66,.3,83.94],[0,-1,0],.52)[0];
 assert.ok(cut.object.material.name.includes('joint fin en graphite'));
 assert.ok(cut.point.y>.001&&cut.point.y<.006);
 for(const y of [.12,.78,1.6])assert.equal(ray([10.67,y,92],[-1,0,0],15).length,0);
 const oldBins=ray([-19.1,1.35,87.82],[0,-1,0],1.28);
 assert.ok(oldBins.some(hit=>hit.object.material.name.includes('acier patiné des comptoirs')));
 assert.ok(!canOccupy(-19.1,87.82,true,.27,true,true));
});
