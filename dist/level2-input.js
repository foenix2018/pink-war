import {createPadReleaseGate} from './gamepad-neutral.js';
import {menuPadBlocksGameplay} from './menu-pad-navigation.js';
import {padLook} from './sensitivity-options.js';
import {createTouchOrbit} from './touch-orbit.js?v=rotation-edge-v56';
import {savePreferredView} from './view-options.js';
import {touchAnalogSprint} from './locomotion.js';
import {gamepadTravelMotion} from './gamepad-travel.js';
export {touchAnalogSprint} from './locomotion.js';
// M02 official Pink Wars controls adapter.
// Input mappings are imported from the game's production desktop-input module
// instead of copying arbitrary button values.
import {routeControllerEdges} from './controller-journal.js';
import {DesktopGamepadInput,desktopAxis,createHeldCross,createPadCommandEdges} from './desktop-input.js';
import {desktopZoomHeld} from './desktop-modifier-controls.js';
export const PINK_WARS_KEYS=Object.freeze({
  forward:['KeyW','KeyZ','ArrowUp'],back:['KeyS','ArrowDown'],left:['KeyA','KeyQ','ArrowLeft'],right:['KeyD','ArrowRight'],
  fire:'MouseLeft',jump:['Space','KeyJ'],interact:'KeyF',next:'KeyE',reload:'KeyR',
  crouch:'KeyC',pause:'Escape',sprint:['ShiftLeft','ShiftRight'],
  melee:'KeyX',charge:'KeyB'
});
export function createPinkWarsInput(){
 const input=new DesktopGamepadInput(),commands=createPadCommandEdges(),heldCross=createHeldCross(),releaseGate=createPadReleaseGate();let fireBlocked=false;
 const held=(keys,...codes)=>codes.some(k=>keys.has(k));
 function read(dt,keys,devices,{focused=true}={}){
  if(!focused){input.reset();commands.reset();heldCross(false,0);releaseGate.reset();fireBlocked=true;return {moveX:0,moveZ:0,lookX:0,lookY:0,gamepadMoving:false,gamepadRunBlend:0};}
  const pad=input.select(devices||[],{focused});
  const normalized=pad?pad.axes:[0,0,0,0];
  const {actions,edges}=commands.read(pad,dt,{armed:true,menu:!!globalThis.document?.querySelector('dialog[open]')});
  const consumed=menuPadBlocksGameplay(pad)||routeControllerEdges(edges);
  if(consumed)releaseGate.requireRelease();
  const blocked=consumed||releaseGate.blocks(pad);const repeatCross=heldCross(!blocked&&actions.jump,dt);
  if(blocked){commands.suppressSquare();fireBlocked=true;return {moveX:0,moveZ:0,lookX:0,lookY:0};}
  if(!actions.fire)fireBlocked=false;
  const move=gamepadTravelMotion(normalized[0],normalized[1]);
  const keyX=Number(held(keys,...PINK_WARS_KEYS.right))-Number(held(keys,...PINK_WARS_KEYS.left)),keyZ=Number(held(keys,...PINK_WARS_KEYS.back))-Number(held(keys,...PINK_WARS_KEYS.forward));
  const gamepadMoving=!!(move.x||move.z)&&!keyX&&!keyZ;
  return {
   gamepadMoving,gamepadRunBlend:gamepadMoving?move.runBlend:0,
   moveX:move.x+keyX,
   moveZ:move.z+keyZ,
   lookX:desktopAxis(normalized[2])*1.6*padLook(),
   lookY:desktopAxis(normalized[3])*1.35*padLook(),
   fire:!!actions.fire&&!fireBlocked,
   companion:edges.has('companion'),
   aim:actions.aim||desktopZoomHeld(keys),
   sprint:actions.sprint||held(keys,...PINK_WARS_KEYS.sprint),
   jump:actions.jump||held(keys,...PINK_WARS_KEYS.jump),jumpPressed:edges.has('jump')||repeatCross,
   crouchToggle:edges.has('crouch'),
   interact:edges.has('interact'),interactHeld:!!actions.interact,next:edges.has('next'),reload:edges.has('reload'),pause:edges.has('pause'),
   melee:edges.has('melee'),charge:edges.has('charge')
  };
 }
 return {read,reset(){input.reset();commands.reset();heldCross(false,0);releaseGate.reset();fireBlocked=false;}};
}
// Shared Pink Wars / RLH mobile input: left movement stick, right half swipe-camera.
// Keep gamepad/keyboard mappings from DesktopGamepadInput unchanged.
// Appui LONG sur VISER en troisième personne (`onAimView('enter')`) = vue FPS visée ; un nouvel appui (`onAimView('exit')`) = retour à
// la posture normale en 3e personne, visée coupée. Un appui bref garde son rôle (activer / couper la visée). La préférence de vue
// enregistrée reste « 3e personne » : cette bascule est temporaire.
export const AIM_HOLD_MS=420;
export function createPinkWarsTouch(host,{onFire,onJump,onInteract,onNext,onReload,onCrouch,onView,onPause,onAim,onAimView,swipeLook=false,lookSurface=host,canStartLook}={}){
 const touch=(window.matchMedia?.('(pointer:coarse)')?.matches??(navigator.maxTouchPoints>0))||(lookSurface!==host&&navigator.maxTouchPoints>0);
 if(!touch)return {state:{x:0,z:0,lookX:0,lookY:0,lookDX:0,lookDY:0,fire:false,aim:false,sprint:false,jump:false},step(){return 0;},releaseLook(){},reset(){}};
 const root=document.createElement('div');root.id='m02-touch-controls';
 root.innerHTML='<div class="m02-stick" id="m02-move" aria-label="Déplacement"><div class="m02-stick-ring"><span class="m02-stick-knob"></span></div><small>SE DÉPLACER</small></div>'+
   
   '<div class="m02-actions"><button data-m02="aim">VISER</button><button data-m02="fire">TIR</button><button data-m02="jump" aria-label="Sauter">SAUT</button><button data-m02="interact">F · ACTION</button><button data-m02="next">ARME</button><button data-m02="reload">↻</button><button data-m02="crouch">ACCROUPI</button><button data-m02="pause">Ⅱ</button></div>';
 document.body.append(root);
 const state={x:0,z:0,lookX:0,lookY:0,lookDX:0,lookDY:0,fire:false,aim:false,sprint:false,jump:false};
 const aimButton=root.querySelector('[data-m02="aim"]');let aimLatched=false,aimFps=false,aimHold=0,aimPointer=null,aimTouchId=null;
 const setAim=value=>{state.aim=!!value;aimButton.setAttribute('aria-pressed',String(state.aim));onAim?.(state.aim);};
 const cancelAimHold=()=>{clearTimeout(aimHold);aimHold=0;aimPointer=null;aimTouchId=null;};
 const resetAim=()=>{cancelAimHold();aimFps=false;aimLatched=false;setAim(false);};
 aimButton.setAttribute('aria-pressed','false');aimButton.setAttribute('aria-label','Activer ou désactiver la visée');
 // iOS Safari can lose a pointerup / pointercancel (system gesture, notification, a second finger, the page losing
 // focus). Held controls register a forced release; latched touch aim persists until the next tap or a lifecycle reset.
 // The safety nets below release held controls as soon as the
 // screen is known to be untouched, so the stick can never stay deflected and the fire button can never stay held.
 let firePointer=null;
 const releasers=new Set();let fingers=0,idleFor=0,sawTouch=false;
 const releaseAll=()=>{for(const release of [...releasers])release();};
 // Pointer and Touch identifiers are independent. Track the first real touch on VISER so a missing pointerup cannot leave the long-press timer armed.
 const countFingers=e=>{fingers=e.touches?e.touches.length:fingers;if(aimTouchId!==null&&Array.from(e.changedTouches||[]).some(t=>t.identifier===aimTouchId))cancelAimHold();if(fingers===0)releaseAll();};
 document.addEventListener('touchstart',e=>{sawTouch=true;fingers=e.touches.length;if(aimTouchId===null){const t=Array.from(e.changedTouches||[]).find(t=>aimButton.contains(t.target));if(t)aimTouchId=t.identifier;}},{passive:true,capture:true});
 document.addEventListener('touchend',countFingers,{passive:true,capture:true});
 document.addEventListener('touchcancel',countFingers,{passive:true,capture:true});
 const suspend=()=>{resetAim();releaseAll();state.lookDX=state.lookDY=0;};
 for(const name of ['blur','pagehide','orientationchange'])window.addEventListener(name,suspend);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
 const bindStick=(id,ax,az)=>{
  const element=root.querySelector(id),ring=element.querySelector('.m02-stick-ring'),knob=element.querySelector('.m02-stick-knob');
  let pointer=null;
  function set(e){
   const box=ring.getBoundingClientRect(),r=box.width*.32;
   const dx=e.clientX-(box.left+box.width/2),dy=e.clientY-(box.top+box.height/2),norm=Math.min(1,r/(Math.hypot(dx,dy)||1));
   const x=dx*norm/r,y=dy*norm/r;
   state[ax]=Math.abs(x)<.08?0:x;state[az]=Math.abs(y)<.08?0:y;
   state.sprint=touchAnalogSprint(state.x,state.z);
   knob.style.transform='translate('+dx*norm+'px,'+dy*norm+'px)';
  }
  const forceRelease=()=>{if(pointer!==null){try{element.releasePointerCapture(pointer);}catch{}}pointer=null;state[ax]=state[az]=0;state.sprint=false;knob.style.transform='';};
  releasers.add(forceRelease);
  const release=e=>{if(pointer!==e.pointerId)return;forceRelease();};
  // A new finger on the stick always takes over: a stale pointer left by a lost pointerup must never lock the stick.
  element.addEventListener('pointerdown',e=>{e.preventDefault();if(pointer!==null&&pointer!==e.pointerId)forceRelease();pointer=e.pointerId;try{element.setPointerCapture(e.pointerId);}catch{}set(e);});
  element.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;e.preventDefault();set(e);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(name,release);
 };
 bindStick('#m02-move','x','z');
 // A free swipe on the right half looks around; it never fires.
 const orbit=createTouchOrbit({swipe:true});let lookPointer=null;
 const forceEndLook=()=>{if(lookPointer!==null){
  const id=lookPointer;lookPointer=null;orbit.end(id);
  try{host.releasePointerCapture(id);}catch{}
 }};
 releasers.add(forceEndLook);
 const captureLook=lookSurface!==host, lookOptions=captureLook?{capture:true,passive:false}:false;
 lookSurface.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||e.clientX<innerWidth*.5||lookPointer!==null||canStartLook&&!canStartLook(e))return;
  if(captureLook&&e.cancelable)e.preventDefault();
  lookPointer=e.pointerId;orbit.start(e.pointerId,e.clientX,e.clientY,innerWidth);
  try{host.setPointerCapture(e.pointerId)}catch{}
 },lookOptions);
 lookSurface.addEventListener('pointermove',e=>{
  if(e.pointerId!==lookPointer)return;
  const delta=orbit.move(e.pointerId,e.clientX,e.clientY);
  state.lookDX+=delta.fineX;
  state.lookDY+=delta.deltaY;
  // The orbit continues independently of pointermove until the finger is recentered.
  if(captureLook&&e.cancelable)e.preventDefault();
 },lookOptions);
 const endLook=e=>{if(e.pointerId===lookPointer){orbit.end(e.pointerId);lookPointer=null;}};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])lookSurface.addEventListener(name,endLook,lookOptions);
 const actions={jump:onJump,interact:onInteract,next:onNext,reload:onReload,crouch:onCrouch,view:onView,pause:onPause};
 for(const b of root.querySelectorAll('button')){
  const name=b.dataset.m02;
  if(name==='jump')releasers.add(()=>{state.jump=false;});
  if(name==='fire')releasers.add(()=>{firePointer=null;if(state.fire){state.fire=false;onFire?.(false);}});
  if(name==='aim')releasers.add(()=>{cancelAimHold();if(state.aim&&!aimLatched)setAim(false);});
  b.addEventListener('pointerdown',e=>{
   e.preventDefault();e.stopPropagation();
   if(name==='fire'&&firePointer!==null&&firePointer!==e.pointerId)return;
   try{b.setPointerCapture(e.pointerId);}catch{}
   if(name==='fire'){firePointer=e.pointerId;state.fire=true;onFire?.(true);}
   else if(name==='aim'){
    if(e.pointerType==='touch'){
     if(aimPointer!==null&&aimPointer!==e.pointerId)return;
     aimPointer=e.pointerId;
     // Déjà en vue FPS d'un appui long : cet appui ramène à la posture normale (3e personne), visée coupée.
     if(aimFps){aimFps=false;if(onAimView?.('exit')){savePreferredView('third');aimLatched=false;setAim(false);return;}}
     aimLatched=!aimLatched;setAim(aimLatched);
     clearTimeout(aimHold);
     aimHold=setTimeout(()=>{aimHold=0;if(onAimView?.('enter')){savePreferredView('third');aimFps=true;aimLatched=true;setAim(true);try{navigator.vibrate?.(18);}catch{}}},AIM_HOLD_MS);
    }else{aimLatched=false;setAim(true);}
   }
   else {if(name==='jump')state.jump=true;actions[name]?.();}
  });
  if(name==='jump')for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>{state.jump=false;});
  if(name==='fire'){ // fire + aim with one thumb: sliding inside the button's circle turns the view; the screen swipe stays as it was
   let last=null;
   b.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.pointerId===firePointer)last={id:e.pointerId,x:e.clientX,y:e.clientY};});
   b.addEventListener('pointermove',e=>{
    if(!last||e.pointerId!==last.id||!state.fire)return;
    const dx=e.clientX-last.x,dy=e.clientY-last.y;last.x=e.clientX;last.y=e.clientY;
    if(!swipeLook){const r=b.getBoundingClientRect();if(Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))>Math.max(r.width,r.height)/2*1.15)return;}
    state.lookDX+=Math.max(-90,Math.min(90,dx))*1.5;state.lookDY+=Math.max(-90,Math.min(90,dy))*1.5;
   });
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{if(last?.id===e.pointerId)last=null;});
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{
   if(name==='fire'&&e.pointerId===firePointer){firePointer=null;state.fire=false;onFire?.(false);}
   else if(name==='aim'){if(e.pointerType==='touch'&&e.pointerId!==aimPointer)return;cancelAimHold();if(!aimLatched)setAim(false);}
  });
 }
 // Watchdog: a control still marked held while no finger has touched the screen for a moment is a stale one.
 return {state,root,releaseAim:resetAim,releaseLook(){forceEndLook();state.lookDX=state.lookDY=0;},step(dt){
  const held=state.x||state.z||state.fire||state.jump||(state.aim&&!aimLatched)||lookPointer!==null;
  if(held&&sawTouch&&fingers===0){idleFor+=dt||0;if(idleFor>.25){releaseAll();idleFor=0;}}else idleFor=0;
  return orbit.step(dt);},reset(){const wasFiring=state.fire;releaseAll();if(!wasFiring)onFire?.(false);state.x=state.z=state.lookX=state.lookY=state.lookDX=state.lookDY=0;state.fire=state.sprint=state.jump=false;resetAim();}};
}
