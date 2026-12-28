import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {jetpackPitch,stepFlightLean,createJetpackPose} from '../dist/hero-jetpack-pose.js';

const degrees=T.MathUtils.radToDeg;
test('NPS-03 · vitesse longitudinale signée, zone neutre et limites',()=>{
 for(const [speed,angle] of [[0,0],[.1,0],[-.1,0],[2.2,-55],[4.8,-69],[-1.65,36],[-3.6,46],[9,-69],[-9,46],[NaN,0]]){
  assert.ok(Math.abs(degrees(jetpackPitch(speed))-angle)<1e-6);
 }
});

test('NPS-03 · inversion amortie, même réponse entre 20 et 120 Hz',()=>{
 const values=[20,30,60,120].map(hz=>{
  const s={pitch:0,rate:0};
  for(let i=0;i<hz;i++)stepFlightLean(s,jetpackPitch(4.8),1/hz,13);
  for(let i=0;i<hz/5;i++){
   const before=s.pitch;
   stepFlightLean(s,jetpackPitch(-3.6),1/hz,13);
   assert.ok(s.pitch>=before&&s.pitch<jetpackPitch(-3.6));
  }
  return s.pitch;
 });
 assert.ok(Math.max(...values)-Math.min(...values)<1e-9);
});

function rig(){
 const root=new T.Group(),bones=[],names=new Map(),data={bones:[]};
 function add(name,parent,y){
  const bone=new T.Bone();parent.add(bone);bone.position.y=y;root.updateMatrixWorld(true);
  data.bones.push({q:bone.quaternion.toArray(),parent:bones.indexOf(parent),inverse:bone.matrixWorld.clone().invert().toArray()});
  names.set(name,bone);bones.push(bone);return bone;
 }
 const hips=add('Hips',root,1),legs=[],knees=[],feet=[];
 let last=hips;
 for(const n of ['Spine','Spine1','Spine2','Neck','Head'])last=add(n,last,.13);
 for(const side of ['Left','Right']){
  const thigh=add(side+'UpLeg',hips,0),shin=add(side+'Leg',thigh,-.41);
  legs.push(thigh);knees.push(shin);feet.push(add(side+'Foot',shin,-.4));
 }
 const actor={bones,data,bone:n=>names.get(n)};
 return {actor,root,hips,feet,jet:createJetpackPose({actor,hips,legs,knees,feet})};
}
test('NPS-03 · casque stabilisé, jambes dans le prolongement du corps et racine fixe',()=>{
 const {actor,root,feet,jet,hips}=rig(),state={weight:1};
 root.position.set(6,2,-3);root.rotation.y=1.2;
 const local=b=>root.worldToLocal(b.getWorldPosition(new T.Vector3()));
 for(const forward of [4.8,-3.6]){
  for(const b of actor.bones)b.quaternion.identity();
  jet.apply(.016,{airborne:true,jetpack:true,presentationSnap:true},{forward},state,false);
  root.updateMatrixWorld(true);
  const head=actor.bone('Head');
  assert.ok(local(head).z*forward<0&&local(feet[0]).z*forward>0);
  assert.ok(Math.abs(root.getWorldQuaternion(new T.Quaternion()).angleTo(head.getWorldQuaternion(new T.Quaternion())))<.1);
  assert.deepEqual(root.position.toArray(),[6,2,-3]);assert.equal(root.rotation.y,1.2);
  jet.restore();assert.equal(hips.quaternion.w,1);assert.equal(feet[0].quaternion.w,1);
 }
});
test('NPS-03 · la coupure ramène au saut classique, sans résidu au sol',()=>{
 const {jet,actor}=rig(),state={weight:1},motion={forward:4.8};
 jet.apply(.016,{airborne:true,jetpack:true,presentationSnap:true},motion,state,false);
 for(let i=0;i<60;i++){
  for(const b of actor.bones)b.quaternion.identity();
  jet.apply(1/60,{airborne:true,jetpack:false},motion,state,false);
  if(!i)assert.ok(state.jetPitch<-.9);
 }
 assert.equal(state.jetPitch,0);
 jet.apply(.016,{airborne:true,jetpack:true},motion,state,false);
 jet.apply(.016,{airborne:true,jetpack:true,fall:true},motion,state,false);
 assert.equal(state.jetPitch,0);
});
