import {createGrenadeExplosionV4} from './grenade-explosion-v4.js';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {chassisRadius,blastRadius} from './explosion-profile.js';

// A fired launcher reports both contact and detonation. Only the latter owns
// the explosion. A normal kill is owned by the animated chassis at landing.
export function activitySource(e,instantKill=false){
 let radius,form='grenade';
 switch(e?.type){
  case 'impact':case 'training-hit':
   if(e.launcher||!(e.splash>0))return null;
   radius=e.splash;
   break;
  case 'companion-explosion':radius=e.splash;break;
  case 'charge-blast':
   radius=e.radius??(e.kind==='launcher'?5.5:7.5);
   if(e.kind==='prime')form='sentinel';
   break;
  case 'turret-destroyed':
   form='turret';radius=chassisRadius(form,e.scale);break;
  case 'kill':
   if(!instantKill)return null;
   form=e.form||'stalker';
   radius=chassisRadius(form,e.scale??(e.elite?(form==='probe'?1.13:1.3):1));
   break;
  default:return null;
 }
 if(!(radius>0)||![radius,e.x,e.y,e.z].every(Number.isFinite))return null;
 return {x:e.x,y:e.y,z:e.z,radius:blastRadius(radius),form};
}

// One bounded set of batches for all non-chassis events in a given scene.
export function createActivityExplosions(T,scene,{camera,low=false,getContext,getListener,getYaw,
 audio=null,instantKill=false,groundAt=null}={}){
 const sound=audio||createRobotShutdownAudio({getContext,getListener,getYaw,maxVoices:low?2:4});
 let fx=null;
 function handle(event,game){
  const at=activitySource(event,instantKill);
  if(!at)return false;
  const {x,y,z}=at;
  const floor=groundAt?groundAt(at):game?.groundHeight?.(x,z,y)??game?.surfaceHeight?.(x,z,game.time,y+.1);
  // Missing support should never project a sheet of dust into empty space.
  at.groundY=Number.isFinite(floor)?Math.min(floor,y):Math.min(0,y);
  fx??=createGrenadeExplosionV4(T,scene,{camera,maxBlasts:low?2:4,quality:low?'low':'normal'});
  fx.spawn(at);
  sound.play('blast',at);
  return true;
 }
 return {handle,update(dt){sound.sync();fx?.update(dt);},
  reset(){fx?.reset();if(!audio)sound.stop();},
  dispose(){fx?.dispose();if(!audio)sound.dispose();},
  stats:()=>fx?.stats()};
}
