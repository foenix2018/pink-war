import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCivilRetarget} from '../dist/lylu-civil-retarget.js';
import {GHJU_CIVIL_ASSET,LYLU_CIVIL_ASSET} from '../dist/lylu-civil-hideout.js';

function civilSkeleton(asset){
  const glb=readFileSync(new URL(asset));
  const {nodes,skins}=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const parentByChild=new Map(nodes.flatMap((node,parent)=>
    (node.children??[]).map(child=>[child,parent])));
  const joints=new Set(skins[0].joints);
  return Array.from(joints,index=>{
    const parent=parentByChild.get(index);
    return [nodes[index].name,joints.has(parent)?nodes[parent].name:null];
  });
}

test('LYLU et GHJU civils partagent les mêmes 69 os et la même hiérarchie',()=>{
  const lylu=civilSkeleton(LYLU_CIVIL_ASSET);
  assert.equal(lylu.length,69);
  assert.deepEqual(lylu,civilSkeleton(GHJU_CIVIL_ASSET));
});

// Include the campaign's extra spine segment and clavicles. Skin joints are
// deliberately in reverse-hierarchy order, as in the actual Mixamo asset.
function fixture(){
  const source=new T.Group(),target=new T.Group(),rig=new Map(),civil=new Map();
  function joint(name,civilName,parent,position,yaw=0){
    const bone=new T.Bone(),copy=new T.Bone();
    bone.position.fromArray(position);bone.rotation.y=yaw;
    copy.position.copy(bone.position);copy.quaternion.copy(bone.quaternion);
    (parent?rig.get(parent).bone:source).add(bone);
    (parent?rig.get(parent).copy:target).add(copy);
    rig.set(name,{bone,copy,parent});
    if(civilName)civil.set(civilName,{bone:copy});
  }
  joint('Hips','Pelvis',null,[0,1,0],Math.PI);
  joint('Spine','Spine','Hips',[0,.12,0],.08);
  joint('Spine1',null,'Spine',[0,.1,0],.09);
  joint('Spine2','Chest','Spine1',[0,.1,0],-.04);
  joint('Neck','Neck','Spine2',[0,.16,.03]);
  joint('Head','Head','Neck',[0,.09,0]);
  for(const [side,prefix,sign] of [['L','Left',1],['R','Right',-1]]){
    joint(prefix+'Shoulder',null,'Spine2',[sign*.06,.10,0]);
    joint(prefix+'Arm','UpperArm_'+side,prefix+'Shoulder',[sign*.12,.02,0]);
    joint(prefix+'ForeArm','ForeArm_'+side,prefix+'Arm',[sign*.12,-.2,0]);
    joint(prefix+'Hand','Hand_'+side,prefix+'ForeArm',[sign*.10,-.18,.05]);
    joint(prefix+'UpLeg','Thigh_'+side,'Hips',[sign*.11,-.03,0]);
    joint(prefix+'Leg','Shin_'+side,prefix+'UpLeg',[0,-.4,.04]);
    joint(prefix+'Foot','Foot_'+side,prefix+'Leg',[0,-.38,-.04]);
  }
  source.updateMatrixWorld(true);
  const entries=[...rig.values()].reverse(),bones=entries.map(e=>e.bone);
  const data={bones:entries.map(({bone,parent})=>({parent:parent?bones.indexOf(rig.get(parent).bone):-1,
    p:bone.position.toArray(),q:bone.quaternion.toArray(),inverse:bone.matrixWorld.clone().invert().toArray()}))};
  const actor={bones,data,bone:name=>rig.get(name)?.bone};
  const apply=createCivilRetarget(T,target,civil).bind({actor,root:source});
  return {apply,rig};
}

const rotation=object=>object.getWorldQuaternion(new T.Quaternion());
test('la pose civile retrouve le torse, les épaules et la tête même si leurs parents suivent dans le tableau',()=>{
  const {rig,apply}=fixture();
  apply(1);
  for(const {bone,copy} of rig.values())assert.ok(rotation(copy).angleTo(rotation(bone))<1e-6);

  rig.get('Hips').bone.rotateX(.14);
  rig.get('Spine2').bone.rotateY(-.3);
  rig.get('Head').bone.rotateZ(.1);
  rig.get('RightArm').bone.rotateX(-.38);
  apply(1);
  for(const name of ['Hips','Spine','Spine2','Neck','Head','RightArm','RightForeArm']){
    const {bone,copy}=rig.get(name);
    assert.ok(rotation(copy).angleTo(rotation(bone))<1e-6,name);
  }
});

test('la main civile suit l’avant-bras avec une amplitude de poignet limitée',()=>{
  const {rig,apply}=fixture(),{bone,copy}=rig.get('RightHand'),rest=copy.quaternion.clone();
  bone.rotateZ(Math.PI*.8);
  apply(1);
  assert.ok(copy.quaternion.angleTo(rest)<=.620001);
  assert.ok(copy.quaternion.angleTo(rest)>.4);
  assert.ok(copy.getWorldPosition(new T.Vector3()).distanceTo(bone.getWorldPosition(new T.Vector3()))<1e-6);
});
