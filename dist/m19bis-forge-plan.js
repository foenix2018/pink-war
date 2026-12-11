import {FORGE_TRANSFER as TRANSFER} from './m19bis-forge-transfer.js';
export const FORGE_DECK=Object.freeze({x:12.5,z:-219.8,hx:4.65,hz:26.0,y:-3.03});
export const FORGE_BALCONY=Object.freeze({x:5.72,z:-210,hx:3.03,hz:2.6,y:FORGE_DECK.y});
export const FORGE_CONSOLE=Object.freeze({x:14.25,z:-213.65,radius:1.75});
export const FORGE_EXIT=Object.freeze({x:12.3,z:-242.0,radius:2.32});
export const FORGE_FLOOR=-10.15;
export const FORGE_START=Object.freeze([12.4,-192]);
export const FORGE_PATH=Object.freeze([FORGE_START,[12.4,-199],[11.3,-206],[13.2,-210],[14.25,-213.15],[12.5,-222],[12.5,-234],[12.3,-242]]);
export const VATS=Object.freeze([{x:-6.7,z:-212.4,r:3.3},{x:-8.5,z:-228.6,r:2.6}]);
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
export function forgeGrade(x,z,base){
 const w=ease((-z-194.4)/6.7)*(1-ease((-z-246.8)/6.0))*ease((x+22)/4.3)*(1-ease((x-34)/6));
 if(w===0)return base;
 return base+(FORGE_FLOOR+.18*Math.cos(x*.18+z*.37)-base)*w;
}
export function forgeNear(player,site){
 return Math.hypot(player.x-site.x,player.z-site.z)<site.radius&&Math.abs(player.elevation-FORGE_DECK.y)<1.02;
}
export function forgeCollisionParts(){
 const d=FORGE_DECK,s=FORGE_BALCONY;
 const box=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'forge',surface:'metal'});
 const walk=(id,p)=>({...box(id,p.x,p.z,p.hx,p.hz,p.y-.29,.29),groundSurface:true,walkableSurface:true});
 return [
  walk('passerelle-forge',d),walk('belvedere-forge',s),
  box('garde-entree-forge-est',d.x+d.hx-.095,(TRANSFER.guardStart+TRANSFER.guardEnd)*.5,.135,(TRANSFER.guardStart-TRANSFER.guardEnd)*.5,d.y,1.26),
  box('garde-forge-est',d.x+d.hx-.095,-221.2,.135,22.58,d.y,1.26),
  box('garde-forge-ouest-amont',d.x-d.hx+.085,-201.08,.135,6.31,d.y,1.26),
  box('garde-forge-ouest-aval',d.x-d.hx+.085,-228.42,.135,15.46,d.y,1.26),
  box('garde-belvedere-ouest',s.x-s.hx+.065,s.z,.13,s.hz,d.y,1.26),
  box('garde-belvedere-nord',s.x,s.z+s.hz-.055,s.hx,.14,d.y,1.26),
  box('garde-belvedere-sud',s.x,s.z-s.hz+.055,s.hx,.14,d.y,1.26),
  ...[-1,1].map(side=>box('transfert-montant-'+side,TRANSFER.x+side*TRANSFER.frameX,TRANSFER.headZ,.23,.27,d.y,4.22)),
  box('console-forge',FORGE_CONSOLE.x+1.50,FORGE_CONSOLE.z,.51,.47,d.y,1.66),
  box('coffret-forge',FORGE_CONSOLE.x+2.25,FORGE_CONSOLE.z-.68,.24,.38,d.y,1.21),
  box('poste-forge',FORGE_EXIT.x+2.55,FORGE_EXIT.z,.47,.35,d.y,1.38)
 ];
}
export function forgeWalkSurface(x,z){
 for(const [id,p] of [['passerelle-forge',FORGE_DECK],['belvedere-forge',FORGE_BALCONY]])if(Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz)return {id,height:p.y,surface:'metal'};
 return null;
}
export function createForgeCycle(){
 let started=false,elapsed=0;
 function reset(done=false){started=done;elapsed=done?3.9:0;}
 function start(){if(started)return false;started=true;return true;}
 function step(dt){if(started)elapsed=Math.min(3.9,elapsed+dt);}
 function snapshot(){return {started,position:ease(elapsed/3.9),safe:elapsed>=3.9};}
 return {reset,start,step,snapshot};
}
