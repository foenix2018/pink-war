// Physical presentation is independent of aim rays, damage, tracked headset pose
// and controller anchors. All values are metres/radians in the held gun frame.
import {frameDelta} from './frame-timing.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function reloadPose(progress,{pistol=false,heavy=false}={}){
 const t=clamp(progress||0,0,1),show=smooth(0,.13,t)*(1-smooth(.84,1,t));
 const out=smooth(.12,.28,t)*(1-smooth(.48,.64,t)),seat=smooth(.62,.68,t)*(1-smooth(.68,.76,t));
 const rack=smooth(.76,.81,t)*(1-smooth(.82,.92,t));
 return{x:-.035*show,y:-.045*show+seat*.012,z:.035*rack,pitch:(heavy?.21:.14)*show,yaw:(pistol?-.22:.12)*show,roll:(pistol?.31:.42)*show,
  magazineY:-out*(pistol?.12:.24),magazineZ:out*.045,magazinePitch:out*.18,hand:out,seat,rack};
}
// Flat-screen presentation only. The system Reduce Motion preference applies
// to the camera and viewmodel without touching the actual movement controller.
const damp=(a,b,k,dt)=>a+(b-a)*(-Math.expm1(-k*dt));
const finite=v=>Number.isFinite(v)?v:0;
export function createFPSMotion({reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false}={}){
 let phase=0,bob=0,sprint=0,turn=0,tilt=0,side=0,forward=0,air=0,lastYaw=null,lastPitch=null,lastGround=true,lastVertical=0,lastTime=null,landAge=Infinity,impact=0;
 const state={x:0,y:0,z:0,pitch:0,yaw:0,roll:0,cameraY:0,cameraRoll:0,sprint:0};
 function reset(){phase=bob=sprint=turn=tilt=side=forward=air=impact=0;landAge=Infinity;lastYaw=lastPitch=lastTime=null;lastGround=true;lastVertical=0;for(const k of Object.keys(state))state[k]=0;}
 function update({time=0,dt=.016,velocity={},yaw=0,pitch=0,grounded=true,verticalSpeed=0,crouched=false,aiming=0,sprinting=false,tracked=false}={}){
  dt=frameDelta(dt);time=finite(time);yaw=finite(yaw);pitch=finite(pitch);verticalSpeed=finite(verticalSpeed);
  if(tracked){reset();return state;}
  const vx=finite(velocity?.x),vz=finite(velocity?.z),rawSpeed=Math.hypot(vx,vz);
  if(lastTime!==null&&(time<lastTime||time-lastTime>1)||rawSpeed>25){reset();lastTime=time;lastGround=grounded;lastVertical=verticalSpeed;lastYaw=yaw;lastPitch=pitch;return state;}
  if(lastTime!==null&&time===lastTime)dt=0;
  const speed=Math.min(8,rawSpeed),ads=clamp(finite(Number(aiming)),0,1),localSide=clamp(vx*Math.cos(yaw)-vz*Math.sin(yaw),-8,8),localForward=clamp(-vx*Math.sin(yaw)-vz*Math.cos(yaw),-8,8);
  // Repeated aim/camera calls in one simulation frame must not create another
  // landing or swallow look motion. Only consume a new sample as time advances.
  if(dt>0||lastTime===null){
   if(!lastGround&&grounded){impact=clamp(-lastVertical/8,0,1);landAge=0;}
   if(!grounded){impact=0;landAge=Infinity;}
   lastGround=grounded;lastVertical=verticalSpeed;lastTime=time;
   const dy=lastYaw===null?0:Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw)),dp=lastPitch===null?0:pitch-lastPitch;
   lastYaw=yaw;lastPitch=pitch;
   turn=damp(turn,clamp(dy/Math.max(.001,dt)*.004,-.034,.034),16,dt);
   tilt=damp(tilt,clamp(dp/Math.max(.001,dt)*.004,-.028,.028),16,dt);
  }
  landAge+=dt;
  // One short absorption and release, not an instantaneous position snap.
  const land=grounded?impact*smooth(0,.055,landAge)*(1-smooth(.065,.30,landAge)):0;
  if(grounded)phase=(phase+speed*dt*(crouched?2.1:2.55))%(Math.PI*2);
  const targetBob=Math.min(1,speed/6)*Number(grounded);bob=damp(bob,targetBob,targetBob>bob?12:19,dt);
  sprint=damp(sprint,Number(grounded&&sprinting&&speed>3.2&&ads<.2),grounded?11:22,dt);
  side=damp(side,localSide,15,dt);forward=damp(forward,localForward,14,dt);air=damp(air,grounded?0:clamp(verticalSpeed/8,-1,1),15,dt);
  // Intentional: no walking cadence or sprint pose during free flight. The
  // vertical body/weapon reaction uses a separate, bounded pitch channel.
  const stepBob=grounded?bob:0,runPose=grounded?sprint:0,walk=(1-ads*.95)*stepBob,soft=reduced?.42:1,cam=reduced?.24:1;
  const gaitY=(.75*Math.cos(phase*2)-.25)*.008*walk;
  Object.assign(state,{x:soft*(Math.sin(phase)*.007*walk-turn*.38+runPose*.020),
   y:soft*(gaitY-land*.014-runPose*.042+tilt*.22),
   z:soft*(-Math.max(0,forward)*.0009*(1-ads)*Number(grounded)+air*.012*(1-ads)+runPose*.015),
   pitch:soft*(-tilt*.55-runPose*.12+air*.027*(1-ads)+land*.018),yaw:soft*(-turn*.83+runPose*.24),roll:soft*(-turn*.65-side*.0017*(1-ads)+runPose*.10),
   cameraY:cam*(Math.sin(phase*2)*.006*stepBob*(1-ads*.95)-land*.046),cameraRoll:cam*clamp(-side*.001,-.006,.006)*(1-ads),sprint:runPose});
  return state;
 }
 return{state,update,reset};
}
// Call after assigning the normal camera pose. Never change a tracked XR camera.
export function applyFPSCameraMotion(camera,game,{tracked=false,active=true,player=game?.player,velocity=game?.playerVelocity,yaw=player?.yaw}={}){
 if(tracked||!active||!player){if(camera.userData?.fpsMotion){camera.userData.fpsMotion.driver.reset();delete camera.userData.fpsMotion;}return;}
 const data=camera.userData.fpsMotion||(camera.userData.fpsMotion={driver:createFPSMotion(),time:game.time});
 const p=player,x=finite(p.x),z=finite(p.z),y=finite(p.elevation),elapsed=game.time-data.time;
 const discontinuity=!!data.position&&(elapsed<0||elapsed>1||Math.hypot(x-data.position.x,z-data.position.z)>Math.max(1.5,frameDelta(elapsed)*15+.2)||Math.abs(y-data.position.y)>Math.max(1.8,frameDelta(elapsed)*18));
 if(discontinuity)data.driver.reset();
 const dt=discontinuity?0:frameDelta(elapsed);data.time=game.time;data.position={x,z,y};
 const state=data.driver.update({time:game.time,dt,velocity,yaw,pitch:camera.rotation.x,grounded:p.grounded&&!p.jetpackActive,verticalSpeed:p.verticalSpeed,crouched:p.crouched,aiming:Number(game.aimingPrecision||game.precisionAiming),sprinting:!!game.movement?.sprint});
 camera.position.y+=state.cameraY;camera.rotation.z+=state.cameraRoll;
}
