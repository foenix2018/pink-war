import {createCompanionFlightAudio} from './companion-flight-audio.js';
import {createNanoReloadBeam} from './nano-reload-beam.js?v=nano-organique-2';
import {nanoWeaponSwap,nanoSwapStage} from './nano-weapon-swap.js';
import {segmentBox} from './game-logic.js';
import {createCompanionModel} from './companion-model.js';
import {COMPANION_SHOT,companionNeedsProtection,companionThreat,companionClear,companionHover,replayCompanionHover,campaignCompanionHover,safeCompanionHover,fireCompanionShot} from './companion-escort.js?v=hero-escort-1';
import {createCompanionTorch} from './companion-torch.js';
import {createGabCommunication,companionMoodForEvent} from './companion-communication.js';

export function createAICompanion(T,scene,characterId='ghju'){
 const defensive=characterId!=='lylu',name=defensive?'Gaby':'Cara',color=defensive?0xff65b1:0x57baff,cfg=COMPANION_SHOT[name];
 const root=new T.Group();root.name=name+' / autonomous phase sphere';root.userData.companionLight=true;root.userData.shadowActor={scale:.48};scene.add(root);
 const model=createCompanionModel(T,root,defensive),torch=createCompanionTorch(T,scene),communication=createGabCommunication(T,root,{defensive});
 const transfer=createNanoReloadBeam(T,scene,color),port=new T.Vector3(),flightAudio=createCompanionFlightAudio();
 const flash=new T.PointLight(color,0,2.2,2);root.add(flash);
 const up=new T.Vector3(0,1,0),target=new T.Vector3(),end=new T.Vector3(),muzzle=new T.Vector3(),direction=new T.Vector3(),forward=new T.Vector3(),q=new T.Quaternion(),face=new T.Matrix4();
 let energy=100,cooldown=0,pulse=0,initialized=false,assists=0,state='Follow',disposed=false,age=0,lastAlert=-100,lastWorry=-100,swapGun=null;
 function update(dt,{game,camera,active=true,assistance=true,torchEnabled=true,communicationsEnabled=true,formation=null,followPlayer=null,placementClear=null,tracked=false,reloadGun=null,audioContext=null,sound=true}={}){
  if(disposed)return;
  const swap=dt>0&&reloadGun?.userData.drawNanoSwitch?nanoWeaponSwap(game):null;
  if(swapGun&&(!swap||swapGun!==reloadGun))swapGun.userData.drawNanoSwitch(null,color);
  swapGun=swap?reloadGun:null;
  if(swapGun)swapGun.userData.drawNanoSwitch(swap,color);
  const phase=swap?nanoSwapStage(swap.age):null;
  const building=!!(swap&&phase.beam>0);
  const reloading=dt>0&&game?.state==='playing'&&game.player.hp>0&&game.nanoReloading&&reloadGun?.userData.reloadPort;
  root.visible=active||!!reloading||!!swap;
  if(!reloading&&!building)transfer.hide();
  if(!root.visible){model.update(0,{active:false,flight:false});flightAudio.mute();flash.intensity=0;torch.update(0,{active:false});communication?.reset();return;}
  dt=Math.min(.05,Math.max(0,dt));if(!dt||game?.state!=='playing'){model.update(0,{active:false,flight:false});flightAudio.mute();return;}
  age+=dt;energy=Math.min(100,energy+dt*4);cooldown=Math.max(0,cooldown-dt);pulse=Math.max(0,pulse-dt*2);
  const player=followPlayer??game.player,yaw=player.yaw||0;
  if(formation==='campaign'&&camera)camera.getWorldDirection(direction);
  const hover=formation==='campaign'
   ?campaignCompanionHover(player,age,defensive,{aspect:camera?.aspect,pitch:camera?direction.y:0})
   :(formation==='replay'?replayCompanionHover:companionHover)(player,age,defensive);
  if(tracked&&camera){camera.getWorldPosition(direction);for(const axis of ['x','y','z'])hover.point[axis]+=direction[axis]-hover.head[axis];Object.assign(hover.head,{x:direction.x,y:direction.y,z:direction.z});}
  if((reloading||swap)&&formation!=='replay'){
   const side=defensive?-.36:.36;
   const x=Math.cos(yaw),z=Math.sin(yaw);
   Object.assign(hover.point,{x:hover.head.x+side*x-.90*z,y:hover.head.y+.21,z:hover.head.z-side*z-.90*x});
  }
  const allowed=p=>!placementClear||placementClear(p.x,p.z);
  const {head,point}=hover;
  const fromHead=u=>({x:head.x+(point.x-head.x)*u,y:head.y+(point.y-head.y)*u,z:head.z+(point.z-head.z)*u});
  let safe=safeCompanionHover(head,point,game.obstacles,yaw);
  if(!allowed(safe)){
   const dx=point.x-head.x,dz=point.z-head.z,lateral=dx*Math.cos(yaw)-dz*Math.sin(yaw);
   const other={x:point.x-2*lateral*Math.cos(yaw),y:point.y,z:point.z+2*lateral*Math.sin(yaw)};
   safe=[safeCompanionHover(head,other,game.obstacles,yaw),...([.7,.50,.30].map(u=>safeCompanionHover(head,fromHead(u),game.obstacles,yaw)))].find(allowed)
    ??{...head,y:head.y+.19};
  }
  target.set(safe.x,safe.y,safe.z);
  if(!initialized||root.position.distanceTo(target)>5){root.position.copy(target);initialized=true;}
  else{
   const next=root.position.clone().lerp(target,1-Math.exp(-dt*(reloading||swap?12:8)));let fraction=1;
   for(const box of game.obstacles){const hit=segmentBox(root.position,next,{...box,hx:box.hx+.16,hz:box.hz+.16,y:(box.y||0)-.16,height:box.height+.32});if(hit!==null)fraction=Math.min(fraction,Math.max(0,hit-.02));}
   if(!allowed(root.position)||!allowed(next))root.position.copy(target);
   else root.position.lerp(next,fraction);
   // Reanchor after the player passes a doorway instead of leaving a stuck
   // sphere behind the wall. The new anchor is clear from the player's head.
   if(fraction<.01&&root.position.distanceTo(target)>1.5)root.position.copy(target);
  }
  flightAudio.update({active:game.player.hp>0,listener:head,source:root.position,yaw,audioContext,sound});
  forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
  if(camera){camera.getWorldDirection(direction);if(tracked){forward.x=direction.x;forward.z=direction.z;}forward.y=T.MathUtils.clamp(direction.y,-.5,.25);}
  const foe=active&&assistance&&companionNeedsProtection(game)?companionThreat(game,root.position):null;
  // Speech is reserved for meaningful warnings and support actions. Gunshots never spam it.
  const threatAhead=active&&communicationsEnabled&&communication&&game.enemies?.some(e=>!e.arrivalPending&&e.hp>0&&e.awareness==='engaged'&&Math.hypot(e.x-game.player.x,e.z-game.player.z)<12&&companionClear(root.position,{x:e.x,y:(e.elevation||0)+(e.aimHeight||1.25),z:e.z},game.obstacles));
  if(threatAhead&&age-lastAlert>18){lastAlert=age;communication.say('danger',{audio:audioContext,sound});}
  else if(active&&communicationsEnabled&&communication&&game.player.hp<28&&age-lastWorry>22&&age-lastAlert>3){lastWorry=age;communication.say('inquiet',{audio:audioContext,sound});}
  // Turn the actual optic toward the palm during dissolution, before the beam is visible.
  const forging=!!(swapGun&&swapGun.userData.nanoSwitchPalm(port,phase.travel));
  const assembling=building&&forging;
  const receiving=assembling||(reloading&&reloadGun.userData.reloadPort(port));
  if(forging||receiving)end.copy(port);
  else if(foe)end.set(foe.x,(foe.elevation||0)+(foe.aimHeight||1.25),foe.z);
  else end.set(hover.head.x+forward.x*12,hover.head.y-.15+forward.y*8,hover.head.z+forward.z*12);
  q.setFromRotationMatrix(face.lookAt(end,root.position,up));if(root.parent)q.premultiply(root.parent.getWorldQuaternion(new T.Quaternion()).invert());
  root.quaternion.slerp(q,1-Math.exp(-dt*(forging?46:10)));root.updateMatrixWorld(true);
  // The phase pupil is the real emitter; shots travel in the main simulation
  // and never debit ammunition or use the player's recoil/haptic events.
  muzzle.set(0,0,.151);root.localToWorld(muzzle);
  if(receiving&&companionClear(muzzle,port,game.obstacles))transfer.update(muzzle,port,game.time,assembling?phase.travel:1-game.reloadRemaining/game.weapon.reload,assembling?phase.beam:1);
  else transfer.hide();
  if(!swap&&!receiving&&foe&&cooldown<=0&&energy>=cfg.cost){
   direction.subVectors(end,muzzle).normalize();const bore=new T.Vector3(0,0,1).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()));
   if(bore.dot(direction)>.985&&fireCompanionShot(game,name,muzzle,foe,color)){
    energy-=cfg.cost;cooldown=cfg.interval;pulse=1;assists++;model.react();
   }
  }
  flash.intensity=receiving?1.4:pulse*3;state=swap?'Assemblage':receiving?'Recharge':pulse>.2?'Protect':cooldown>0?'Cooldown':'Follow';
  torch.update(dt,{game,origin:muzzle,head:hover.head,forward,active:game.player.hp>0&&active&&torchEnabled});
  model.update(dt,{pulse,active:root.visible,flight:true,speaking:!!communication?.snapshot()?.speaking});
  communication?.update(dt,{camera});
 }
 return {name,root,update,preview:dt=>{model.update(dt);communication?.update(dt);},
  say:(mood='message',options={})=>communication?.say(mood,options)||false,
  stopSpeaking:()=>communication?.stop(),
  react(event){if(event?.name===name&&['companion-assist','companion-phase'].includes(event.type)){
   pulse=1;model.react();communication?.say(companionMoodForEvent(event,defensive),{audio:event.audioContext||null,sound:event.sound!==false});
  }},
  reset(){flightAudio.mute();swapGun?.userData.drawNanoSwitch(null,color);swapGun=null;energy=100;cooldown=pulse=age=0;initialized=false;transfer.hide();assists=0;state='Follow';lastAlert=lastWorry=-100;flash.intensity=0;root.quaternion.identity();model.reset();communication?.reset();torch.reset();},
  snapshot:()=>({name,state,reloadBeam:transfer.visible,visible:root.visible,energy:Math.round(energy),cooldown,assists,position:root.position.toArray(),torch:torch.snapshot(),model:model.stats(),communication:communication?.snapshot()||null}),
  dispose(){if(disposed)return;disposed=true;flightAudio.dispose();swapGun?.userData.drawNanoSwitch(null,color);swapGun=null;root.removeFromParent();transfer.dispose();torch.dispose();communication?.dispose();model.dispose();}
 };
}
