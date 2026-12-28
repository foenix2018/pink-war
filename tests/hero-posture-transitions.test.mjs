import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun,WEAPON_FRAME} from '../dist/weapons.js';
import {GRIP} from '../dist/hands.js';
import {CHARACTERS} from '../dist/characters.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {ArenaGame} from '../dist/game-logic.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from '../dist/campaign-hero-motion.js';
import {createFPSMotion,applyFPSCameraMotion} from '../dist/fps-motion.js';
import {smoothShoulderBoom} from '../dist/shoulder-camera-boom.js';

function hero(profile){
 const k=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));
 const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);
 installShadowUnit(m,profile);m.root.scale.setScalar(m.heightScale);return m;
}
function bootSamples(m){
 const points=[];
 for(const b of m.shadowUnit.armour.bindings.filter(b=>b.source.parent.name.includes('segmented boot'))){
  const p=b.source.geometry.attributes.position,seen=new Set();
  for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(',');if(!seen.has(key)){seen.add(key);points.push({mesh:b.source,i});}}
 }
 return points;
}
const floor=(x,z)=>.04*x+.07*z;
function game(heroId,slope){
 const height=slope?floor:()=>0;
 const g=new ArenaGame([],()=>.5,{height,surfaces:(x,z)=>[{id:'test-floor',height:height(x,z),surface:'concrete'}],routes:[],lifts:[]},heroId);
 g.start?.();g.nextWave=Infinity;g.toSpawn=0;g.player.x=g.player.z=g.player.elevation=0;
 return g;
}
function pose(m,g,dt,{snap=false,prev}={}){
 const p=g.player;let f=campaignHeroMotion(g,{dt,previous:prev});
 if(snap)f={...f,presentationSnap:true,moving:false,velocity:{x:0,y:0,z:0},speed:0};
 m.root.position.set(p.x,p.elevation,p.z);m.root.rotation.y=p.yaw;
 m.animate(g.time,f.moving,0,0,0,dt,{...heroFlightFlags(p),...f});
 return f;
}
function step(m,g,dt,input){
 const prev={x:g.player.x,z:g.player.z,y:g.player.elevation};g.step(dt,input);pose(m,g,dt,{prev});
}
for(const profile of CHARACTERS)test(profile.id+': actual armored slide never marches or crosses the floor (flat and slope, 30/60/120 Hz)',()=>{
 const m=hero(profile),boots=bootSamples(m),pt=new T.Vector3();
 assert.ok(boots.length>10);
 try{
  for(const slope of [false,true])for(const hz of [30,60,120]){
   const g=game(profile.id,slope),dt=1/hz;resetCampaignHeroMotion(g);pose(m,g,dt,{snap:true});
   const floorAt=slope?floor:()=>0;let minimum=Infinity,frames=0,phase=null,firstSlideDistance=null,lastSlideDistance=null;
   for(let i=0;i<Math.round(1.3*hz);i++)step(m,g,dt,{z:-1,sprint:true});
   step(m,g,dt,{z:-1,sprint:true,crouchToggle:true});
   for(let i=0;i<Math.round(1.4*hz);i++){
    const p=g.player;
    if(p.sliding||m._slide>.025){
     m.root.updateMatrixWorld(true);
     for(const b of boots){pt.fromBufferAttribute(b.mesh.geometry.attributes.position,b.i).applyMatrix4(b.mesh.matrixWorld);minimum=Math.min(minimum,pt.y-floorAt(pt.x,pt.z));}
     const j=m.jointPositions();assert.ok(j.rightAnkle.distanceTo(j.leftAnkle)>.12);
     if(p.sliding){
      frames++;assert.equal(m.nativeMotion,'crouchIdle');assert.ok(m.locomotion.planted.every(x=>!x));
      const gait=m.locomotion.gait;if(phase===null){phase=gait.phase;firstSlideDistance=gait.distance;}
      assert.ok(Math.abs(gait.phase-phase)<1e-8,'slide phase must not cycle');lastSlideDistance=gait.distance;
      if(m._slide>.85){
       assert.ok(j.leftHip.y-p.elevation<.56,'pelvis low, feet ahead');
       for(let hand=0;hand<2;hand++){
        const grip=hand===1?m.gun.userData.hand:WEAPON_FRAME[m.weapon].support||WEAPON_FRAME[m.weapon].dual?m.gun.userData.support:m.freeHand;
        assert.ok(m.arms[hand].hand.getWorldPosition(new T.Vector3()).distanceTo(grip.localToWorld(new T.Vector3(...GRIP.wrist)))<.002,'grip stays on weapon during slide');
       }
      }
     }
    }
    const p2=g.player;assert.ok(Math.abs(m.root.position.y-p2.elevation)<1e-8);
    step(m,g,dt,{z:0});
   }
   assert.ok(frames>hz*.45);assert.ok(lastSlideDistance-firstSlideDistance>.6,'actual displacement still recorded');
   assert.ok(minimum>-.018,`sole penetration ${minimum} ${profile.id} ${hz} ${slope}`);
   assert.equal(g.player.sliding,false);assert.ok(m._slide<.02);
  }
 }finally{m.dispose();}
});
test('checkpoint/reveal discards prior slide and landing, mid-air reveal seeds current authentic pose without a synthetic launch',()=>{
 const m=hero(CHARACTERS[0]),g=game(CHARACTERS[0].id,false),dt=1/60;
 try{
  for(let i=0;i<80;i++)step(m,g,dt,{z:-1,sprint:true});
  step(m,g,dt,{z:-1,sprint:true,crouchToggle:true});
  for(let i=0;i<15;i++)step(m,g,dt,{});
  assert.ok(m._slide>.9);
  // A checkpoint starts a fresh body, no lingering slide or false landing.
  Object.assign(g.player,{x:2,z:5,elevation:0,sliding:false,crouched:false,grounded:true,verticalSpeed:0});
  resetCampaignHeroMotion(g);pose(m,g,dt,{snap:true});
  assert.equal(m._slide,0);assert.equal(m.jumpPose.phase,'grounded');assert.equal(m.jumpPose.compression,0);
  // A hidden jump had taken off. On returning directly to grounded, no fake impact.
  Object.assign(g.player,{elevation:2,grounded:false,verticalSpeed:-6});
  pose(m,g,dt);const launches=m.jumpPose.launches;assert.equal(m.jumpPose.phase,'descent');
  Object.assign(g.player,{elevation:0,grounded:true,verticalSpeed:0});
  pose(m,g,dt,{snap:true});assert.equal(m.jumpPose.phase,'grounded');assert.equal(m.jumpPose.compression,0);assert.equal(m.jumpPose.launches,launches);
  Object.assign(g.player,{elevation:2,grounded:false,verticalSpeed:-3});
  pose(m,g,dt,{snap:true});assert.equal(m.jumpPose.phase,'descent');assert.equal(m.jumpPose.launches,launches);
  assert.ok(m.actor.bones.every(b=>b.position.toArray().every(Number.isFinite)&&b.quaternion.toArray().every(Number.isFinite)));
  // A real subsequent landing still absorbs impact and does not freeze.
  Object.assign(g.player,{elevation:1,grounded:false,verticalSpeed:-7});pose(m,g,dt);
  Object.assign(g.player,{elevation:0,grounded:true,verticalSpeed:0});pose(m,g,dt);
  assert.equal(m.jumpPose.phase,'landing');assert.ok(m.jumpPose.compression>0);
 }finally{m.dispose();}
});
test('FPS repeat, re-entry and teleport never replay stale motion; ordinary landing still absorbs',()=>{
 const f=createFPSMotion();f.update({time:1,dt:.05,velocity:{x:0,z:-5},sprinting:true});const v={...f.update({time:1.05,dt:.05,velocity:{x:0,z:-5},sprinting:true})};
 for(let i=0;i<10;i++)assert.deepEqual({...f.update({time:1.05,dt:.05,velocity:{x:0,z:-5},sprinting:true})},v);
 const c=new T.PerspectiveCamera(),g={time:1,player:{x:0,z:0,elevation:0,grounded:false,verticalSpeed:-8},playerVelocity:{x:0,z:0}};
 const cam=()=>{c.position.set(g.player.x,g.player.elevation+1.67,g.player.z);c.rotation.set(0,0,0);applyFPSCameraMotion(c,g);return c.position.y;};
 cam();g.time+=.05;cam();assert.ok(c.userData.fpsMotion);
 smoothShoulderBoom(c,1,g.time,{x:0,y:1.67,z:0});assert.equal(c.userData.fpsMotion,undefined);
 Object.assign(g.player,{grounded:true,verticalSpeed:0});g.time+=.05;assert.ok(Math.abs(cam()-1.67)<1e-8);
 // Real landing in this view is still present.
 Object.assign(g.player,{grounded:false,verticalSpeed:-8,elevation:1});g.time+=.05;cam();
 Object.assign(g.player,{grounded:true,verticalSpeed:0,elevation:0});g.time+=.05;assert.ok(cam()<1.67);
 // Teleport while the landing is active consumes no stale camera compression.
 Object.assign(g.player,{x:20,z:4});g.time+=.05;assert.ok(Math.abs(cam()-1.67)<1e-8);
 applyFPSCameraMotion(c,g,{active:false});assert.equal(c.userData.fpsMotion,undefined);
});
test('unarmed LYLU movement comparison rig forwards authored slide, jump and snap flags',()=>{
 const m=createLyluMotionRig(),p={x:0,z:0,elevation:0,grounded:true,crouched:true,sliding:true};
 try{
  m.update(0,.016,{position:p,yaw:0,moving:true,velocity:{z:-4},crouched:true,slide:true,presentationSnap:true});
  assert.equal(m._slide,1);assert.equal(m.nativeMotion,'crouchIdle');p.sliding=false;p.crouched=false;
  m.update(.016,.016,{position:p,yaw:0,moving:false,velocity:{z:0},crouched:false,presentationSnap:true});
  assert.equal(m._slide,0);
 }finally{m.dispose();}
});
