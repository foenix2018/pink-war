// Jetpack : vol nettement plus rapide qu'à pied, presque autant de côté, et corps couché vers la trajectoire.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {playerTravelSpeed,PLAYER_SPEEDS,JETPACK_TRAVEL} from '../dist/locomotion.js';
import {jetpackLean,jetpackRoll,createJetpackPose} from '../dist/hero-jetpack-pose.js';

function vol(x,z,{sprint=false,hz=60,xr=false}={}){
 const g=new ArenaGame([]),dt=1/hz;g.nextWave=999;g.toSpawn=0;g.enemies=[];g.player.jetpackEnabled=g.player.doubleJumpEnabled=true;g.player.jetpackDuration=4;
 const pas=(jump,edge)=>g.step(dt,{x,z,sprint,jump,jumpPressed:edge,...(xr?{xrRunBlend:0,xrSprintGrip:false}:{})}),n=s=>Math.round(s*hz);
 for(let i=0;i<n(.3);i++)pas(false,false);const sol=Math.hypot(g.playerVelocity.x,g.playerVelocity.z);
 pas(true,true);for(let i=0;i<n(.2);i++)pas(true,false);pas(false,false);pas(true,true);for(let i=0;i<n(1);i++)pas(true,false);
 assert.equal(g.player.jetpackActive,true);const v=Math.hypot(g.playerVelocity.x,g.playerVelocity.z);
 pas(false,false);for(let i=0;i<n(3);i++)pas(false,false);
 return {sol,v,apres:Math.hypot(g.playerVelocity.x,g.playerVelocity.z)};
}
test('le vol va plus vite qu’à pied dans toutes les directions, à 30 comme à 120 images par seconde',()=>{
 for(const hz of [30,120]){
  assert.ok(Math.abs(vol(0,-1,{hz}).v-JETPACK_TRAVEL.cruise)<.05);assert.ok(Math.abs(vol(0,-1,{hz,sprint:true}).v-JETPACK_TRAVEL.sprint)<.05);
  for(const x of [-1,1]){const r=vol(x,0,{hz,sprint:true});assert.ok(r.v>7&&r.v<=JETPACK_TRAVEL.strafeMax+.01,`latéral ${r.v}`);
   assert.ok(r.apres<=PLAYER_SPEEDS.strafeMax+.01,'au sol, le pas de côté garde sa limite');}
 }
});
test('à pied et en VR rien ne change',()=>{
 assert.equal(playerTravelSpeed({}),PLAYER_SPEEDS.walk);assert.equal(playerTravelSpeed({sprint:true}),PLAYER_SPEEDS.sprint);
 const xr={runBlend:0,sprintGrip:false,aim:false};assert.equal(playerTravelSpeed({xr,jetpack:true}),playerTravelSpeed({xr}));
 assert.ok(vol(1,0,{xr:true}).v<=PLAYER_SPEEDS.strafeMax+.01);
});
test('inclinaison : symétrique, nulle à l’arrêt, bornée en diagonale',()=>{
 assert.equal(jetpackRoll(0),0);assert.equal(jetpackRoll(NaN),0);assert.ok(Math.abs(jetpackRoll(3)+jetpackRoll(-3))<1e-12);
 assert.ok(jetpackRoll(7)>.8&&jetpackRoll(7)<.9);
 for(const f of [-4,0,4,8])for(const l of [-7,-2,0,2,7]){const {pitch,roll}=jetpackLean(f,l);assert.ok(Math.hypot(pitch,roll)<=T.MathUtils.degToRad(69)+1e-9);}
});
test('de côté, la tête part vers la trajectoire, les pieds traînent à l’opposé et le corps ne bouge pas de sa position',()=>{
 const root=new T.Group(),bones=[],names=new Map(),data={bones:[]};
 const add=(name,parent,x,y)=>{const b=new T.Bone();parent.add(b);b.position.set(x,y,0);root.updateMatrixWorld(true);data.bones.push({q:b.quaternion.toArray(),parent:bones.indexOf(parent),inverse:b.matrixWorld.clone().invert().toArray()});names.set(name,b);bones.push(b);return b;};
 const hips=add('Hips',root,0,1),legs=[],knees=[],feet=[];let last=hips;
 for(const n of ['Spine','Spine1','Spine2','Neck','Head'])last=add(n,last,0,.13);
 for(const [side,x] of [['Left',-.1],['Right',.1]]){legs.push(add(side+'UpLeg',hips,x,0));knees.push(add(side+'Leg',legs.at(-1),0,-.41));feet.push(add(side+'Foot',knees.at(-1),0,-.4));}
 const actor={bones,data,bone:n=>names.get(n)},jet=createJetpackPose({actor,hips,legs,knees,feet}),state={weight:1};
 for(const sens of [1,-1]){
  for(const b of bones)b.quaternion.identity();
  jet.apply(.016,{airborne:true,jetpack:true,presentationSnap:true},{forward:0,lateral:6*sens},state,false);root.updateMatrixWorld(true);
  const x=b=>b.getWorldPosition(new T.Vector3()).x*sens;
  assert.ok(x(actor.bone('Head'))>.25);for(const f of feet)assert.ok(x(f)<-.25);
  const haut=new T.Vector3(0,1,0).applyQuaternion(actor.bone('Head').getWorldQuaternion(new T.Quaternion()));assert.ok(haut.y>.96,'la tête reste presque droite');
  assert.deepEqual(root.position.toArray(),[0,0,0]);jet.restore();
 }
});
