// Déplacement arcade d'un véhicule de fiction dans Pink Wars. Ces unités et
// collisions appartiennent exclusivement à la carte 3D de la vallée AEGIS.
import {GRID,HIGH,SUPPORT} from './t01-vallee-data.js?v=2';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=k=>k*k*(3-2*k);
const high=Uint8Array.from(atob(HIGH),c=>c.charCodeAt(0)),low=Uint8Array.from(atob(SUPPORT),c=>c.charCodeAt(0));
export const SHAHEEN_START=Object.freeze({x:-3.5,z:10.5,yaw:0});
export const SHAHEEN_FLOOR=.864,SHAHEEN_TIP=7.52,SHAHEEN_SEUIL=6.224;
export const SHAHEEN_DIM=Object.freeze({halfWidth:4.55,halfLong:6.72,altMax:30});
export const SHAHEEN_KEYS=Object.freeze(['rampe','cabine','latG','latD','trappeG','trappeD']);
const support=[[-1.712,-4.448],[1.712,-4.448],[-1.712,3.488],[1.712,3.488]];
// Footprint uses major visual parts, not a rectangular wall in the sky.
const footprint=[[0,-6.5],[0,6.45],[-1.9,-4.8],[1.9,-4.8],[-1.9,5.1],[1.9,5.1],[0,0],[-4.3,-3.66],[4.3,-3.66],[-4.3,4.59],[4.3,4.59],[-3.1,-3.66],[3.1,-3.66],[-3.1,4.59],[3.1,4.59]];
function gridIndex(x,z){const i=Math.floor((x-GRID.x0)/GRID.step),j=Math.floor((z-GRID.z0)/GRID.step);return i<0||j<0||i>=GRID.w||j>=GRID.h?-1:j*GRID.w+i;}
export function valleySurface(x,z,sol){const k=gridIndex(x,z);return k<0?Infinity:sol(x,z)+Math.max(high[k]*.1,low[k]*.01);}
export function monde(e,p){const c=Math.cos(e.yaw),s=Math.sin(e.yaw);return {x:e.x+p.x*c+p.z*s,z:e.z-p.x*s+p.z*c};}
export function local(e,p){const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=p.x-e.x,dz=p.z-e.z;return {x:dx*c-dz*s,z:dx*s+dz*c};}
export function supportSol(e,terrain){const pts=support.map(([x,z])=>monde(e,{x,z})),ys=pts.map(p=>terrain.solRoulant(p.x,p.z));return {ok:ys.every(Number.isFinite)&&!pts.some(p=>terrain.bloque(p.x,p.z))&&Math.max(...ys)-Math.min(...ys)<.48,y:Math.max(...ys),range:Math.max(...ys)-Math.min(...ys)};}
export function gardeSol(e,terrain){let y=-Infinity;for(const [x,z]of footprint){const p=monde(e,{x,z});y=Math.max(y,terrain.surface(p.x,p.z));}return y;}
export function libreVol(e,terrain){const g=gardeSol(e,terrain);return Number.isFinite(g)&&e.y>=g-.02;}
export function librePieton(e,p,terrain,r=.27){
 if(terrain.bloque(p.x,p.z))return false;
 for(const [x,z] of [[r,0],[-r,0],[0,r],[0,-r]])if(terrain.bloque(p.x+x,p.z+z))return false;
 const a=local(e,p);
 if(Math.abs(a.x)<2.13+r&&a.z>-6.7-r&&a.z<6.45+r)return false;
 // Four nacelles retain their visible extent on the ground.
 for(const x of [-3.1,3.1])for(const z of [-3.66,4.59])if(Math.hypot(a.x-x,a.z-z)<1.17+r)return false;
 if(e.ouvrants?.rampe>.05&&Math.abs(a.x)<1.22+r&&a.z>6.2-r&&a.z<SHAHEEN_TIP+.1)return false;
 return true;
}
export function creerShaheenArcade(terrain,start=SHAHEEN_START){
 const e={...start,y:0,sol:0,vx:0,vz:0,vy:0,rotation:0,phase:'sol',mode:'pied',message:'',pied:{x:0,z:0,y:0,yaw:0,vx:0,vz:0},cabine:{x:0,z:5.7,y:SHAHEEN_FLOOR,yaw:0},ouvrants:Object.fromEntries(SHAHEEN_KEYS.map(k=>[k,0])),cibles:Object.fromEntries(SHAHEEN_KEYS.map(k=>[k,0])),spheres:{gaby:1,cara:1},transition:null};
 function texte(s){e.message=s;}
 function reinit(){Object.assign(e,start,{phase:'sol',mode:'pied',vx:0,vz:0,vy:0,rotation:0,transition:null});for(const k of SHAHEEN_KEYS)e.ouvrants[k]=e.cibles[k]=0;const g=supportSol(e,terrain);e.y=e.sol=Math.max(g.y,gardeSol(e,terrain));const p=monde(e,{x:0,z:SHAHEEN_TIP+1.05});Object.assign(e.pied,p,{y:terrain.solRoulant(p.x,p.z),yaw:e.yaw,vx:0,vz:0});texte('Ouvre la rampe et embarque.');}
 reinit();
 function ouvrir(k){
  if(!SHAHEEN_KEYS.includes(k)||e.transition)return false;
  if(e.phase!=='sol'&&k!=='cabine'){texte('Ouvrants extérieurs verrouillés en vol.');return false;}
  if(k==='cabine'&&e.phase!=='sol'){texte('Cabine verrouillée en vol.');return false;}
  if(k==='cabine'&&e.mode==='soute'&&Math.abs(e.cabine.z-.496)<.39&&e.cibles[k]){texte('Libère le seuil de la porte.');return false;}
  e.cibles[k]=1-e.cibles[k];return true;
 }
 function sph(id){
  if(!['gaby','cara'].includes(id)||e.phase!=='sol'||e.transition){texte('Implantation des sphères au sol.');return false;}
  e.spheres[id]=1-e.spheres[id];e.cibles[id==='gaby'?'trappeG':'trappeD']=1;return true;
 }
 function procheRampe(){const p=local(e,e.pied);return Math.abs(p.x)<1.65&&p.z>=SHAHEEN_TIP-.18&&p.z<=SHAHEEN_TIP+2.10;}
 function transition(kind,from,to,duration){e.transition={kind,from:{...from},to:{...to},t:0,duration,progress:0};e.mode='transition';}
 function action(){
  if(e.transition)return false;
  if(e.mode==='pied'){
   if(!procheRampe()){texte('Approche du pied de la rampe arrière.');return false;}
   if(e.ouvrants.rampe<.98){texte('Ouvre la rampe avant d’embarquer.');return false;}
   const q=local(e,e.pied);transition('embarquer',{...q,y:e.pied.y-e.y,yaw:0},{x:0,z:5.66,y:SHAHEEN_FLOOR,yaw:0},2.1);return true;
  }
  if(e.mode==='soute'){
   if(e.cabine.z<1.38){
    if(e.ouvrants.cabine<.96){texte('Ouvre la double porte de cabine.');return false;}
    transition('siege',e.cabine,{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0},1.7);return true;
   }
   if(e.cabine.z>5.38){
    if(e.ouvrants.rampe<.98){texte('Ouvre la rampe pour descendre.');return false;}
    const p=monde(e,{x:0,z:SHAHEEN_TIP+1.05});
    if(!librePieton(e,p,terrain)){texte('Sol de sortie obstrué.');return false;}
    transition('sortir',{...e.cabine,yaw:Math.PI},{x:0,z:SHAHEEN_TIP+1.05,y:terrain.solRoulant(p.x,p.z)-e.y,yaw:Math.PI},2.1);return true;
   }
   texte('Approche du cockpit ou de la rampe.');return false;
  }
  if(e.mode==='pilote'){
   if(e.phase!=='sol'){texte('Pose le Shaheen avant de quitter le poste.');return false;}
   if(e.ouvrants.cabine<.96){texte('Ouvre la porte de cabine.');return false;}
   transition('quitterSiege',{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0},{x:0,z:1.04,y:SHAHEEN_FLOOR,yaw:Math.PI},1.8);return true;
  }
  return false;
 }
 function avancer(dt,input={}){
  dt=clamp(Number(dt)||0,0,.1);
  for(const k of SHAHEEN_KEYS){const dir=Math.sign(e.cibles[k]-e.ouvrants[k]);e.ouvrants[k]=clamp(e.ouvrants[k]+dir*dt/(k==='rampe'?1.45:.9),0,1);}
  if(e.transition){
   const t=e.transition,tau=t.progress=clamp((t.t+=dt)/t.duration,0,1),k=ease(tau);
   t.pose={x:lerp(t.from.x,t.to.x,k),z:lerp(t.from.z,t.to.z,k),y:lerp(t.from.y,t.to.y,k),yaw:lerp(t.from.yaw,t.to.yaw,k)};
   if(t.kind==='embarquer'||t.kind==='sortir'){
    const z=t.pose.z;
    // Once beyond the deck, the feet follow the actual hinged slope.
    t.pose.y=z<=SHAHEEN_SEUIL?SHAHEEN_FLOOR:z<=SHAHEEN_TIP?lerp(SHAHEEN_FLOOR,0,clamp((z-SHAHEEN_SEUIL)/(SHAHEEN_TIP-SHAHEEN_SEUIL),0,1)):lerp(0,t.kind==='sortir'?t.to.y:t.from.y,clamp((z-SHAHEEN_TIP)/1.05,0,1));
   }
   if(tau>=1){e.transition=null;
    if(t.kind==='embarquer'||t.kind==='quitterSiege'){e.mode='soute';Object.assign(e.cabine,t.to);}
    if(t.kind==='siege'){e.mode='pilote';texte('Ferme les ouvrants avant le décollage.');}
    if(t.kind==='sortir'){e.mode='pied';const q=monde(e,t.to);Object.assign(e.pied,q,{y:terrain.solRoulant(q.x,q.z),yaw:e.yaw+Math.PI,vx:0,vz:0});texte('À pied · accès par la rampe.');}
   }
   return e;
  }
  const x=clamp(input.x||0,-1,1),z=clamp(input.z||0,-1,1),turn=clamp(input.turn||0,-1,1),climb=clamp(input.climb||0,-1,1);
  if(e.mode==='pied'){
   const p=e.pied;p.yaw+=turn*dt*1.6;
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=(x*c-z*s)*dt*2.7,dz=(-x*s-z*c)*dt*2.7;
   const ox=p.x,oz=p.z;
   if(librePieton(e,{x:p.x+dx,z:p.z},terrain))p.x+=dx;
   if(librePieton(e,{x:p.x,z:p.z+dz},terrain))p.z+=dz;
   p.vx=(p.x-ox)/Math.max(dt,.001);p.vz=(p.z-oz)/Math.max(dt,.001);p.y=terrain.solRoulant(p.x,p.z);
  }else if(e.mode==='soute'){
   const p=e.cabine;p.yaw+=turn*dt*1.4;
   // Authoritative walkable aisle: the real seat banks constrain both sides.
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw),nx=clamp(p.x+(x*c-z*s)*dt*1.30,-.31,.31),nz=clamp(p.z+(-x*s-z*c)*dt*1.30,.64,5.95);
   p.x=nx;p.z=nz;p.vx=x;p.vz=z;p.y=SHAHEEN_FLOOR;
  }else if(e.mode==='pilote'){
   if(e.phase==='sol'){
    if(climb>.08){
     if(SHAHEEN_KEYS.some(k=>e.ouvrants[k]>.01||e.cibles[k]>0)){texte('Ferme rampe, portes et trappes avant de décoller.');return e;}
     e.phase='vol';texte('Vol libre · relâche les commandes pour stationner.');
    }else return e;
   }
   // Simple arcade motion/visual interpolation only, with the same map units
   // and scene bounds as the ground simulator. No real-world drone model.
   const yaw=e.yaw+turn*dt*1.28,n=Math.max(1,Math.hypot(x,z)),f=8/n,vx=(x*Math.cos(yaw)-z*Math.sin(yaw))*f,vz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*f,vy=climb*3.8;
   const k=1-Math.exp(-dt*7);e.vx=lerp(e.vx,vx,k);e.vz=lerp(e.vz,vz,k);e.vy=lerp(e.vy,vy,k);
   const target={...e,yaw,x:e.x+e.vx*dt,z:e.z+e.vz*dt,y:clamp(e.y+e.vy*dt,-10,SHAHEEN_DIM.altMax)};
   const supportNext=supportSol(target,terrain),floor=gardeSol(target,terrain);
   if(libreVol(target,terrain)){e.x=target.x;e.z=target.z;e.yaw=target.yaw;e.y=target.y;}else{
    // Reject only the conflicting axis or downward motion; no traversal of the visible shore or rocks.
    for(const axis of ['x','z','yaw']){const trial={...e,[axis]:target[axis]};if(libreVol(trial,terrain))e[axis]=target[axis];else{if(axis==='x')e.vx=0;if(axis==='z')e.vz=0;}}
    const g=gardeSol(e,terrain);if(climb>=0)e.y=Math.max(e.y,target.y);else if(Number.isFinite(g))e.y=Math.max(e.y>g?g:e.y,Math.min(e.y,target.y));
   }
   const sg=supportSol(e,terrain),g=gardeSol(e,terrain);e.sol=sg.y;
   if(climb<-.05&&sg.ok&&Number.isFinite(g)&&e.y<=Math.max(g,sg.y)+.062&&g-sg.y<.37){e.y=Math.max(g,sg.y);e.phase='sol';e.vx=e.vz=e.vy=0;texte('Shaheen posé · tu peux ouvrir les accès.');}
   else if(climb<-.05&&e.y<=g+.10&&!sg.ok){texte('Appuis insuffisants. Choisis un sol plus plat.');e.vy=0;}
  }
  return e;
 }
 return {e,reinit,ouvrir,sph,action,avancer,procheRampe};
}
