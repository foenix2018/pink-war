// Contrôles d'interface des bancs Pink Wars, modèle de doigts indépendant de Safari.
// Aucun contrôle de tir ici. Un doigt = un contrôle, une activation par tap.
const touchPoint=(list,id)=>Array.from(list||[]).find(t=>t.identifier===id);
export function bindVehicleTouch(el,{activate,start,move,release}={}){
 let pid=null,tid=null,held=false,last=-Infinity;const now=()=>performance.now();
 const contains=(target)=>target===el||el.contains(target);
 const inside=p=>{const r=el.getBoundingClientRect();return p.clientX>=r.left&&p.clientX<=r.right&&p.clientY>=r.top&&p.clientY<=r.bottom;};
 const stop=e=>{if(e.cancelable)e.preventDefault();e.stopPropagation();};
 const begin=p=>{if(held)return;held=true;start?.(p);};
 function finish(p,commit=false){
  if(!held)return;const old=pid;held=false;pid=tid=null;last=now();
  try{if(old!==null&&el.hasPointerCapture?.(old))el.releasePointerCapture(old);}catch{}
  release?.();if(commit&&p&&inside(p)){activate?.();el.blur?.();}
 }
 function reset(){finish(null,false);}
 el.addEventListener('pointerdown',e=>{
  if(activate&&e.pointerType==='mouse')return;if(e.pointerType==='mouse'&&e.button!==0)return;
  if(held){if(pid===null&&tid!==null&&e.pointerType==='touch')pid=e.pointerId;return;}stop(e);pid=e.pointerId;begin(e);try{el.setPointerCapture?.(pid);}catch{}
 });
 // Safari may lose pointer capture; document-level ownership survives it.
 document.addEventListener('pointermove',e=>{if(held&&tid===null&&pid===e.pointerId){stop(e);move?.(e);}},{capture:true,passive:false});
 document.addEventListener('pointerup',e=>{if(held&&pid===e.pointerId){stop(e);finish(e,true);}},{capture:true,passive:false});
 document.addEventListener('pointercancel',e=>{if(held&&pid===e.pointerId&&tid===null)finish(null,false);},{capture:true});
 // On iOS Touch and Pointer identifiers differ. If either arrives first, keep
 // the same owner; touchend is a complete fallback, even without pointerdown.
 el.addEventListener('touchstart',e=>{const t=Array.from(e.changedTouches||[]).find(t=>contains(t.target));if(!t||tid!==null)return;stop(e);if(held&&pid!==null){tid=t.identifier;move?.(t);}else{tid=t.identifier;begin(t);}},{passive:false});
 document.addEventListener('touchmove',e=>{const t=tid!==null&&touchPoint(e.changedTouches,tid);if(held&&t){stop(e);move?.(t);}},{capture:true,passive:false});
 document.addEventListener('touchend',e=>{const t=tid!==null&&touchPoint(e.changedTouches,tid);if(held&&t){stop(e);finish(t,true);}else if(held&&tid===null&&pid!==null&&!e.touches?.length){/* pointerup lost: do not leave a held control armed */finish(null,false);}},{capture:true,passive:false});
 document.addEventListener('touchcancel',e=>{if(held&&(tid!==null&&touchPoint(e.changedTouches,tid)||!e.touches?.length))finish(null,false);},{capture:true,passive:true});
 if(activate)el.addEventListener('click',e=>{e.stopPropagation();if(e.detail!==0&&now()-last<650)return;last=now();activate();el.blur?.();});
 el.addEventListener('contextmenu',e=>e.preventDefault());
 return reset;
}
export function readVehicleStick(rect,x,y){const R=Math.max(1,rect.width*.34);let horizontal=(x-rect.left-rect.width*.5)/R,vertical=(y-rect.top-rect.height*.5)/R;const q=Math.max(1,Math.hypot(horizontal,vertical));horizontal/=q;vertical/=q;return {x:Math.abs(horizontal)>.07?horizontal:0,z:Math.abs(vertical)>.07?-vertical:0,dx:horizontal*R,dy:vertical*R};}
// Mapping matching level2-input and the camera convention: positive yaw is left.
export function vehicleLook(dx,dy,lookX,lookY,dt,scale=.0039){const d=Math.max(.016,dt||0);return {turn:Math.max(-1,Math.min(1,-(lookX||0)-(dx||0)*scale/d)),pitch:-(dy||0)*.004-(lookY||0)*d*.3};}
