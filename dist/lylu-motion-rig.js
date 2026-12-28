import * as T from './vendor/three.webgpu.min.js';
import {decompressSync} from './vendor/fflate.module.js';
import {naturalHeroClips} from './hero-motion.js';
import {heroGaitReference} from './hero-locomotion.js';
import {createHeroMotionActor,ALLONGE_COU} from './hero-motion-actor.js';
import {createHeroBodyMotion} from './hero-body-motion.js';
import {LYLU_MOTION_RIG} from './lylu-motion-rig-data.js';

let source;
function motionData(){
  if(source)return source;
  const raw=JSON.parse(new TextDecoder().decode(decompressSync(Uint8Array.from(atob(LYLU_MOTION_RIG),c=>c.charCodeAt(0)))));
  const array=b=>new Float32Array(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
  const legacy=raw.clips.map(c=>({name:c.name,duration:c.duration,animation:new T.AnimationClip(c.name,c.duration,c.tracks.map(t=>
    new (t.type==='vector'?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack)(t.name,array(t.times),array(t.values))))}));
  return source={data:{bones:raw.bones,clips:naturalHeroClips({clips:legacy})},idle:legacy.find(c=>c.name==='idle').animation,
    scale:raw.heightScale,soles:raw.soles.map(side=>side.map(p=>new T.Vector3().fromArray(p)))};
}

// Motion only: no meshes, textures, armor payload, renderer or attachment loader.
export function createLyluMotionRig(){
  const {data,idle,scale,soles}=motionData();
  const actor=createHeroMotionActor(data,{legacyIdle:idle,cou:ALLONGE_COU.lylu}),{root,bone}=actor;
  const bilateral=(name)=>['Left','Right'].map(s=>bone(s+name));
  const body={
    root,actor,hips:bone('Hips'),spine:bone('Spine'),body:bone('Spine2'),
    legs:bilateral('UpLeg'),knees:bilateral('Leg'),feet:bilateral('Foot'),arms:bilateral('Arm'),
    update(time,dt,{position,yaw,velocity,ground,moving,sprint,crouched,...flight}){
      if(position)root.position.set(position.x,position.elevation||0,position.z);
      root.rotation.y=yaw;
      driver.update.call(body,time,moving,0,dt,{
        ...flight,velocity,ground,sprint,crouched,unarmed:true,
        slide:flight.slide??!!position?.sliding,airborne:flight.airborne??(position?.grounded===false),
        verticalSpeed:flight.verticalSpeed??position?.verticalSpeed
      });
    },
    dispose:()=>actor.dispose()
  };
  actor.gaitReference=heroGaitReference(data,[]);
  const driver=createHeroBodyMotion(body);
  // Match initialization and final boot calibration of installPinkWarsSoldier.
  driver.update.call(body,0,false,0,.016,{unarmed:true});
  driver.setSoles(soles);
  root.scale.setScalar(scale);
  return body;
}
