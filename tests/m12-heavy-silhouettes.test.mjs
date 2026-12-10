import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {rempartGeometry} from '../dist/enemy-rempart-model.js';
import {createEnemyFactory} from '../dist/enemies.js';

function bounds(o){
 o.updateMatrixWorld(true);
 const b=new T.Box3(),pt=new T.Vector3(),world=new T.Vector3();
 o.traverse(mesh=>{
  if(!mesh.isSkinnedMesh||!mesh.visible||mesh.material.isMeshBasicMaterial)return;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   mesh.getVertexPosition(i,pt);world.copy(pt).applyMatrix4(mesh.matrixWorld);b.expandByPoint(world);
  }
 });
 return b;
}
test('Rempart neck housing extends down into the existing collar on both detail profiles',()=>{
 for(const detail of ['low','high']){
  const first=rempartGeometry(detail),second=rempartGeometry(detail,'m12');
  assert.notEqual(first,second);
  const local=(model,bone,material)=>{
   const part=model.parts.find(o=>o.key===material).geometry,v=part.attributes.position,skin=part.attributes.skinIndex,slot=model.names.indexOf(bone);
   let min=Infinity,collar=0;
   for(let i=0;i<v.count;i++)if(skin.getX(i)===slot){
    min=Math.min(min,v.getY(i));
    if(Math.abs(v.getX(i))<.13&&v.getY(i)>1.65&&v.getY(i)<1.76&&v.getZ(i)>.23&&v.getZ(i)<.37)collar++;
   }
   return {min,collar};
  };
  assert.ok(local(second,'Head','dark').min<local(first,'Head','dark').min-.03);
  assert.ok(local(second,'Spine2','dark').collar>local(first,'Spine2','dark').collar);
 }
});
test('N12 heavy model variants retain full rigs and ground contact during a patrol and crouch, without new draw batches',()=>{
 const m=()=>new T.MeshStandardMaterial(),g=()=>new T.MeshBasicMaterial(),
  mats={monster:m(),monsterFace:m(),cyan:g(),rose:g(),violet:g(),pale:g()};
 for(const detail of ['low','high']){
  const original=createEnemyFactory(mats,{detail}),fixed=createEnemyFactory(mats,{detail,chassisFinish:'m12'});
  const renderParts=o=>{let count=0;o.traverse(x=>{if(x.isSkinnedMesh)count++;});return count;};
  for(const form of ['bulwark','brute']){
   const a=original.create(false,true,form),b=fixed.create(false,true,form);
   assert.ok(b.userData.chassisFinish);assert.equal(a.userData.chassisFinish,undefined);
   assert.equal(renderParts(a),renderParts(b));
   assert.deepEqual(a.userData.skeleton.bones.map(b=>b.name),b.userData.skeleton.bones.map(b=>b.name));
   const e={form,x:0,z:0,elevation:0,grounded:true,motionZ:1.75,yaw:0,coverCrouch:0};
   for(let n=0;n<44;n++){
    e.z=b.position.z=n*.03;e.coverCrouch=n<24?0:.45;
    b.userData.animate(n/60,n/60,true,e,n/60);
    if([0,8,16,23,28,34,40,43].includes(n)){
     const box=bounds(b);
     assert.ok(Math.abs(box.min.y)<.068,`${form} ${detail} ground contact: ${box.min.y}`);
     assert.ok(box.max.y>1.55);
    }
   }
  }
 }
});
