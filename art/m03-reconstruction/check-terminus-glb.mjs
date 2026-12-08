import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {createM03Art} from '../../dist/m03-reconstruction-art.js';
const [openingDir,midDir,lastDir]=process.argv.slice(2);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function load(dir,name){
  const packed=readFileSync(join(dir,name+'.glb'));
  return (await loader.parseAsync(packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.byteLength),'')).scene;
}
const [avenue,annexe,atelier,depot,cour,relais,echangeur,gare]=await Promise.all([
  load(openingDir,'avenue'),load(openingDir,'annexe'),load(openingDir,'atelier'),load(openingDir,'depot'),
  load(midDir,'cour'),load(midDir,'relais'),load(lastDir,'echangeur'),load(lastDir,'gare')
]);
const lights=[];
const scene=new T.Scene(),art=createM03Art(T,scene,{sector:{avenue,annexe,atelier,depot,ambulance:new T.Group(),
  mid:{cour,relais,echangeur,gare},meta:{lights}},compact:true});
art.build();
const pick=(root,prefix)=>{
  let node;root.traverse(o=>{if(!node&&(o.userData.name||o.name).startsWith(prefix))node=o;});
  assert.ok(node,prefix+' exported as a separate node');return node;
};
const door=pick(cour,'PW_Door_R-01'),arm=pick(relais,'PW_Bras_1_'),trailer=pick(echangeur,'PW_Remorque_'),
  train=pick(gare,'PW_Train_'),ramp=pick(gare,'PW_Rampe_');
const before={door:door.position.z,arm:arm.quaternion.clone(),trailer:trailer.position.x,train:train.position.z,ramp:ramp.quaternion.clone()};
art.setMovable('cellule',true);art.setMovable('barriere',true);art.setMovable('remorque',true);
const van={x:-5.35,z:-159.14,yaw:0};
for(let i=0;i<540;i++)art.update(i/60,1/60,{position:new T.Vector3()},null,{van,hold:{name:'arrimage',remaining:2,total:45}});
const rig=scene.getObjectByName('Ambulance d’Inès');
assert.ok(rig.position.y>1.1&&rig.position.z<-176);
assert.ok(door.position.z<before.door-2);
assert.ok(arm.quaternion.angleTo(before.arm)>1.35);
assert.ok(trailer.position.x<before.trailer-9.5);
for(let i=0;i<630;i++)art.update(i/60,1/60,{position:new T.Vector3()},null,{van,attached:true,departure:true});
assert.ok(train.position.z<before.train-23.9);assert.ok(ramp.quaternion.angleTo(before.ramp)>.3);
assert.ok(rig.position.z<-201&&rig.position.y>1.1);
console.log('Animation réelle des GLB : portes, barrage, remorque, rampe, ambulance et départ du train.');
