import {normalizeDesktopGamepad} from './desktop-input.js';
// UI presentation only. A connected but idle controller does not change the
// HUD. A real pad action hides touch controls; touching the screen restores
// them. Holding the same stick/button after a touch never immediately hides
// the buttons again. No input event is consumed or remapped here.
export function createHudInputMode(){
 let mode='touch';const last=new Map();
 function touch(){mode='touch';return mode;}
 function sample(pads,{touching=false}={}){
  const present=new Set();let changed=false;
  for(const pad of pads||[]){
   if(!pad?.connected)continue;const key=pad.index??0;present.add(key);
   const axes=Array.from(pad.axes||[]).slice(0,4).map(n=>Number.isFinite(n)?n:0);
   const buttons=Array.from(pad.buttons||[]).slice(0,18).map(b=>!!b?.pressed||(Number(b?.value)||0)>.35);
   const old=last.get(key);
   const movement=Math.max(Math.hypot(axes[0]||0,axes[1]||0),Math.hypot(axes[2]||0,axes[3]||0));
   const previous=old?Math.max(Math.hypot(old.axes[0]||0,old.axes[1]||0),Math.hypot(old.axes[2]||0,old.axes[3]||0)):0;
   const stick=movement>.27&&(previous<.20||axes.some((v,i)=>Math.abs(v-(old?.axes[i]||0))>.24));
   const pressed=buttons.some((b,i)=>b&&!old?.buttons[i]);
   if(stick||pressed)changed=true;last.set(key,{axes,buttons});
  }
  for(const key of last.keys())if(!present.has(key))last.delete(key);
  if(!present.size)mode='touch';
  else if(changed&&!touching)mode='pad';
  return mode;
 }
 return {get mode(){return mode;},touch,sample};
}
const installed=new WeakMap();
export function installHudInputMode(doc=document){
 if(installed.has(doc))return installed.get(doc);
 const win=doc.defaultView,body=doc.body;if(!win||!body)return null;
 const state=createHudInputMode(),fingers=new Set();let touchCount=0,mode='touch',timer=null,disposed=false;
 const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('./hud-input-mode.css?v=pad-1',import.meta.url).href;link.dataset.pwInputHud='';doc.head.append(link);
 function apply(next){if(mode===next)return;mode=next;body.classList.toggle('pw-pad-hud-clear',mode==='pad');body.dataset.pwHudInput=mode;}
 function onPointer(e){if(e.pointerType==='touch'||e.pointerType==='pen'){fingers.add(e.pointerId);apply(state.touch());}}
 function releasePointer(e){fingers.delete(e.pointerId);}
 function onTouch(e){touchCount=e.touches?.length||0;apply(state.touch());}
 function onTouchEnd(e){touchCount=e.touches?.length||0;if(!touchCount)fingers.clear();}
 function poll(){
  if(disposed||doc.hidden)return;
  let pads=[];try{pads=Array.from(win.navigator?.getGamepads?.()||[]).map(normalizeDesktopGamepad).filter(Boolean);}catch{}
  apply(state.sample(pads,{touching:fingers.size>0||touchCount>0}));
 }
 function suspend(){fingers.clear();touchCount=0;}
 body.dataset.pwHudInput='touch';
 doc.addEventListener('pointerdown',onPointer,{capture:true,passive:true});doc.addEventListener('pointerup',releasePointer,{capture:true,passive:true});doc.addEventListener('pointercancel',releasePointer,{capture:true,passive:true});
 doc.addEventListener('touchstart',onTouch,{capture:true,passive:true});doc.addEventListener('touchend',onTouchEnd,{capture:true,passive:true});doc.addEventListener('touchcancel',onTouchEnd,{capture:true,passive:true});
 win.addEventListener('blur',suspend);doc.addEventListener('visibilitychange',suspend);win.addEventListener('gamepaddisconnected',poll);
 timer=win.setInterval(poll,80);
 const api={get mode(){return mode;},poll,dispose(){
  if(disposed)return;disposed=true;win.clearInterval(timer);
  doc.removeEventListener('pointerdown',onPointer,true);doc.removeEventListener('pointerup',releasePointer,true);doc.removeEventListener('pointercancel',releasePointer,true);
  doc.removeEventListener('touchstart',onTouch,true);doc.removeEventListener('touchend',onTouchEnd,true);doc.removeEventListener('touchcancel',onTouchEnd,true);
  win.removeEventListener('blur',suspend);doc.removeEventListener('visibilitychange',suspend);win.removeEventListener('gamepaddisconnected',poll);link.remove();body.classList.remove('pw-pad-hud-clear');delete body.dataset.pwHudInput;installed.delete(doc);
 }};
 installed.set(doc,api);return api;
}
