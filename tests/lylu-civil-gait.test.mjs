import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCivilGait} from '../dist/lylu-civil-gait.js';

function fixture(){
  const root=new T.Group(),bones=new Map(),rest=new Map();
  const add=(name,parent,local)=>{
    const bone=new T.Bone();bone.position.fromArray(local);parent.add(bone);
    bones.set(name,bone);rest.set(bone,bone.position.clone());return bone;
  };
  for(const [side,sign] of [['L',-1],['R',1]]){
    const hip=add('Thigh_'+side,root,[.12*sign,.87,0]);
    const knee=add('Shin_'+side,hip,[0,-.37,-.13]);
    add('Foot_'+side,knee,[0,-.39,.12]);
    const shoulder=add('UpperArm_'+side,root,[.22*sign,1.42,0]);
    const elbow=add('ForeArm_'+side,shoulder,[.08*sign,-.22,.04]);
    add('Hand_'+side,elbow,[-.27*sign,-.02,-.16]);
  }
  const probes=['L','R'].map(s=>[{mesh:{matrixWorld:new T.Matrix4(),getVertexPosition(i,out){
    return bones.get('Foot_'+s).localToWorld(out.set(0,-.11,-.03));
  }},index:0}]);
  const gait=createCivilGait(root,name=>bones.get(name),probes);
  return {root,bones,probes,gait,resetPose(){for(const [bone,p] of rest){bone.position.copy(p);bone.quaternion.identity();}}};
}

const world=bone=>bone.getWorldPosition(new T.Vector3());
const support={supportWeight:[1,0]};
const levelFloor=()=>0;

test('la semelle d’appui reste à son point de contact et le pied en l’air poursuit sa foulée',()=>{
  const {root,bones,probes,gait,resetPose}=fixture();
  let first;
  for(let i=0;i<10;i++){
    resetPose();root.position.z=-i*.02;
    bones.get('Foot_L').position.z+=i*.014;
    bones.get('Foot_R').position.y+=.10;
    const airborne=world(bones.get('Foot_R'));
    gait.update(1/60,support,levelFloor,0,1.2);
    const sole=probes[0][0].mesh.getVertexPosition(0,new T.Vector3());
    if(i===1)first=sole.clone();
    if(i>=2)assert.ok(sole.distanceTo(first)<.014);
    assert.ok(world(bones.get('Foot_R')).distanceTo(airborne)<1e-6);
  }
  gait.reset();resetPose();root.position.z=-8;
  gait.update(1/60,support,levelFloor,0,0);
  assert.ok(world(bones.get('Foot_L')).z<-7.9);
});

test('les pieds et les mains restent de leur côté pendant un déplacement',()=>{
  const {bones,gait}=fixture();
  bones.get('Foot_L').position.x=.25;
  bones.get('Foot_R').position.x=-.25;
  gait.update(1/60,{supportWeight:[0,0]},levelFloor,0,3.8);
  for(const [side,sign] of [['L',-1],['R',1]]){
    assert.ok(sign*world(bones.get('Foot_'+side)).x>.067);
    assert.ok(sign*world(bones.get('Hand_'+side)).x>.142);
  }
});
