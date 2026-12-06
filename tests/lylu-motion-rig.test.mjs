import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {applyShadowMaterials,installShadowUnit} from '../dist/shadow-unit-game.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';

function armoredLylu(){
 const profile=CHARACTERS.find(c=>c.id==='lylu'),kit=createCharacterKit(new T.Texture());
 applyShadowMaterials(kit,profile);
 const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));
 const m=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);
 installShadowUnit(m,profile);
 m.root.scale.setScalar(m.heightScale);
 return m;
}

test('la copie de mouvement est le véritable squelette LYLU, sans maillage, texture, armure ou arme',()=>{
 const source=createLyluMotionRig();
 assert.equal(source.actor.bones.length,34);
 const names=[];
 source.root.traverse(node=>{assert.equal(node.isMesh,undefined);if(node.isBone)names.push(node.name);});
 assert.equal(names.length,34);
 assert.equal(source.actor.parts,undefined);
 assert.ok(source.actor.data.clips.some(c=>c.name==='walkRight'&&c.mocap?.moving));
 source.dispose();
});

test('la source civile reproduit les cycles de l’armure et le saut, en marche avant, arrière, diagonale et accroupie',()=>{
 const lite=createLyluMotionRig(),armored=armoredLylu(),dt=1/60,yaw=.7,ground=()=>1.5;
 const near=(a,b,tolerance,msg)=>assert.ok(Math.abs(a-b)<tolerance,`${msg}: ${a} vs ${b}`);
 assert.equal(lite.actor.bones.length,armored.actor.bones.length);
 assert.equal(lite.root.scale.y,armored.root.scale.y);
 for(let i=0;i<lite.actor.bones.length;i++){
  assert.equal(lite.actor.bones[i].name,armored.actor.bones[i].name);
  assert.deepEqual(lite.actor.data.bones[i].inverse,armored.actor.data.bones[i].inverse);
 }
 const position={x:0,z:0,elevation:ground(),grounded:true,verticalSpeed:0};
 for(const segment of [
  {v:[0,0],motion:'idle'}, {v:[0,-2.2],motion:'walk'}, {v:[-2.2,0],motion:'walkLeft'},
  {v:[1.2,-2.1],motion:'walk'}, {v:[0,1.8],motion:'walkBack'}, {v:[0,-5],sprint:true,motion:'run'},
  {v:[1.2,0],crouched:true,motion:'crouchRight'}, {v:[0,0],crouched:true,motion:'crouchIdle'}, {v:[0,-2],jump:true,motion:'walk'},
 ]){
  const [x,z]=segment.v,velocity={x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw)};
  const moving=!!(x||z),opts={position,yaw,velocity,ground,moving,sprint:!!segment.sprint,crouched:!!segment.crouched};
  for(let i=0;i<68;i++){
   position.x+=dt*velocity.x;position.z+=dt*velocity.z;
   const t=i*dt;
   position.grounded=!segment.jump||t>=.60;
   position.verticalSpeed=position.grounded?0:3-10*t;
   position.elevation=ground()+(position.grounded?0:Math.max(0,3*t-5*t*t));
   armored.root.position.set(position.x,position.elevation,position.z);
   armored.root.rotation.y=yaw;
   armored.animate(t,moving,0,0,0,dt,{...opts,unarmed:true,airborne:!position.grounded,verticalSpeed:position.verticalSpeed});
   lite.update(t,dt,opts);
   assert.equal(lite.nativeMotion,armored.nativeMotion);
   assert.equal(lite.jumpPose.phase,armored.jumpPose.phase);
   near(lite.locomotion.gait.phase,armored.locomotion.gait.phase,1e-8,'phase');
   if(i>22){
    for(const n of ['Hips','Spine2','Head','LeftArm','RightForeArm','LeftUpLeg','RightLeg','LeftFoot','RightFoot']){
     const a=lite.actor.bone(n),b=armored.actor.bone(n);
     near(a.quaternion.angleTo(b.quaternion),0,.009,n+' rotation');
     near(a.getWorldPosition(new T.Vector3()).distanceTo(b.getWorldPosition(new T.Vector3())),0,.006,n+' position');
    }
   }
  }
  assert.equal(lite.nativeMotion,segment.motion);
 }
 armored.dispose();lite.dispose();
});
