// Recorded player contacts for the independent mission engines.
// Same physical cadence as the campaign; no new audio context or gameplay noise.
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {createSurfaceSteps} from './surface-steps.js';
import {footfallReflection,laserRoomState} from './laser-sound.js';

export function createMissionFootfallAudio({surfaces,fetchFile=globalThis.fetch,makeBank=createSurfaceSteps,reflection=footfallReflection}={}){
 const cadence=createFootfallCadence();
 let ctx=null,bank=null,activeBefore=false,lastSurface=null,steps=0,landings=0;
 let roomResolver=null;
 const listener={player:null,acousticRoomAt:eye=>typeof roomResolver==='function'?roomResolver(eye):roomResolver};
 function unlock(context){
  if(!context||context.state==='closed'||ctx===context)return;
  bank?.dispose();cadence.reset();ctx=context;
  bank=makeBank(ctx,{surfaces,fetchFile});void bank.load();
 }
 function reset(){cadence.reset();if(activeBefore)bank?.pause();activeBefore=false;}
 function update(dt,player,{active=true,moving=true,surface,room,suppressed=false,onLift=false}={}){
  if(!active||!player||ctx?.state!=='running'||!bank){reset();return;}
  activeBefore=true;
  // Actual listener, not stale combat proxy coordinates while exploring.
  listener.player=player;roomResolver=room;
  const wet=reflection(ctx,listener);
  const event=cadence.step(dt,player,{moving,suppressed,onLift});
  if(!event)return;
  const material=typeof surface==='function'?surface(player):surface;
  if(bank.play(material||'concrete',{...event,landing:event.kind==='landing',destination:ctx.destination,reflection:wet})){
   lastSurface=material||'concrete';if(event.kind==='landing')landings++;else steps++;
  }
 }
 globalThis.document?.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {unlock,update,reset,stats:()=>({sound:ctx?.state??'locked',steps,landings,lastSurface,...(bank?.stats()||{}),room:laserRoomState(ctx)})};
}
