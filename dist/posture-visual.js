import {colliderBaseAt,footprintContains,solidCollider} from './world-collision.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// Saut en vue extérieure : le corps fléchit et pousse avant de quitter le sol (hero-jump.js). La caméra d'épaule
// attend cette impulsion puis rejoint la hauteur réelle ; sans cela elle montait seule et le héros sortait du cadre.
// Rien en vue FPS, ni pour une chute, un double saut ou un départ au jetpack.
function takeoffDip(camera,p,t,y){
 const u=camera.userData,vy=Number(p.verticalSpeed)||0,air=p.grounded===false,epaule=u.pwEpaule;
 let j=u.pwImpulsion;
 if(!j||t<j.time||t-j.time>.5)j=u.pwImpulsion={time:t,air,sol:y,depuis:null};
 if(!air){j.depuis=null;j.sol=y;}
 else if(!j.air&&vy>2.5&&!p.jetpackActive)j.depuis=j.time;
 j.air=air;j.time=t;
 if(j.depuis===null||!(t-epaule>=0&&t-epaule<.25))return 0;
 const k=clamp((t-j.depuis-.03)/.29),rise=y-j.sol;
 if(k>=1||rise<=0||p.jetpackActive){j.depuis=null;return 0;}
 return rise*(1-k*k*(3-2*k));
}
// Camera presentation only: never write the player position, stance, HUD or input.
// A single sample per simulation frame is shared by FPS and third-person callers.
export function visualStance(camera,player,time,{obstacles=[],standing=1.71,drop=.55,ceiling=Infinity,tracked=false,reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false}={}){
 const p=player||{},target=Number(!!p.crouched),y=Number(p.elevation)||0,x=Number(p.x)||0,z=Number(p.z)||0,t=Number(time)||0;
 let s=camera.userData.pwStance;
 if(!s||tracked||t<s.time||t-s.time>1||Math.hypot(x-s.x,z-s.z)>2||Math.abs(y-s.y)>.65){s=camera.userData.pwStance={value:target,time:t,x,y,z};}
 else {const dt=clamp(t-s.time,0,.1);s.value+=(target-s.value)*(-Math.expm1(-(reduced?22:11)*dt));s.time=t;s.x=x;s.y=y;s.z=z;}
 if(Math.abs(s.value-target)<.001)s.value=target;
 // Never make a lowering transition keep the eye above a low structural
 // ceiling. Only inspect the colliders while a visual discrepancy exists.
 if(!tracked&&target&&s.value<.999){
  let roof=ceiling;
  for(const b of obstacles){if(!solidCollider(b)||!Number.isFinite(b.hx+b.hz)||Math.abs(b.x-x)>b.hx+b.hz+.2||Math.abs(b.z-z)>b.hx+b.hz+.2)continue;
   const base=colliderBaseAt(b,x,z);if(base>=y+.92&&base<y+standing+.08&&footprintContains(b,x,z,.15))roof=Math.min(roof,base);}
  if(Number.isFinite(roof))s.value=Math.max(s.value,clamp((standing+y+.08-roof)/drop));
 }
 return s.value+(tracked?0:takeoffDip(camera,p,t,y))/drop;
}
