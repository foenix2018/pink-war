import {wagonWorkFit} from './m19bis-rail-wagons.js';
import {segmentDistance} from './m19bis-front-plan.js';

export const RAIL_START=Object.freeze({x:1,z:-147});
export const RAIL_GATE=Object.freeze({x:12,z:-179,half:4.7,height:7.5,retract:5.1,duration:3.1});
export const RAIL_PANEL=Object.freeze({x:4.2,z:-169.2,radius:2.05});
export const RAIL_END=Object.freeze({x:12.4,z:-192,radius:2.4});
export const RAIL_ROUTE=Object.freeze([[1,-147],[3,-153],[7,-161],[10,-173],[12,-178],[12,-188],[12.4,-192]]);
export const RAIL_PIERS=Object.freeze([
 {x:-15.8,z:-146.8,top:15.5,sx:4.85,sz:4.35},{x:-15.0,z:-158.5,top:14.3,sx:4.2,sz:3.8},
 {x:-14.8,z:-171.3,top:12.9,sx:4.2,sz:3.65},{x:-15.7,z:-183.5,top:7.4,sx:3.8,sz:3.22}
]);
export const RAIL_WAGONS=Object.freeze([
 {x:-8.5,z:-161.5,length:10.4,width:3.35,door:1.55,slant:-1,mark:'R-087'},
 {x:23.1,z:-156.7,length:8.6,width:3.15,door:1.45,slant:1,mark:'R-092'}
]);
export const RAIL_TOWERS=Object.freeze([
 {x:-.65,z:-179.5,width:7.0,depth:7.05,h:15.0},
 {x:25.5,z:-178.4,width:7.8,depth:7.9,h:18.75}
]);
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export function railGrade(x,z,base){
 const w=ease((-z-148)/9)*(1-ease((-z-194)/11));
 if(w===0)return base;
 const main=segmentDistance(x,z,RAIL_ROUTE);
 const grade=-2.56+(z+155)*.013+2.55*ease((main-5.0)/10.0);
 let y=base+(grade-base)*w;
 for(const v of RAIL_WAGONS){
  const k=1-ease(Math.max((Math.abs(x-v.x)-v.width*.59)/4.3,(Math.abs(z-v.z)-v.length*.5)/5.1));
  y+=(.05-y)*k*w;
 }
 return y;
}
export function railNear(p,site){
 return Math.hypot(p.x-site.x,p.z-site.z)<site.radius;
}
export function railCollisionParts(height){
 const b=(id,x,z,hx,hz,h,base)=>({id,x,z,hx,hz,y:base??height(x,z)-.30,height:h,surface:id.includes('wagon')?'metal':'concrete',kind:'rail'});
 return [
  ...RAIL_PIERS.map((p,i)=>b('viaduc-pile-'+i,p.x,p.z,p.sx*.38,p.sz*.39,p.top)),
  ...RAIL_TOWERS.map((p,i)=>b('tour-'+i,p.x,p.z,p.width*.45,p.depth*.45,p.h)),
  ...RAIL_WAGONS.flatMap((w,i)=>{
   const y=height(w.x,w.z),side=(w.length/2-w.door/2)/2,offset=w.length/2-side;
   return [
    b('wagon-paroi-'+i,w.x+w.width*.50,w.z,.14,w.length*.5,2.54,y),
    b('wagon-paroi-'+i,w.x-w.width*.50,w.z+offset,.14,side,2.46,y),
    b('wagon-paroi-'+i,w.x-w.width*.50,w.z-offset,.14,side,2.36,y),
    b('wagon-toit-'+i,w.x,w.z,w.width*.49,w.length*.48,.30,y+2.47),
    ...wagonWorkFit(w).items.map(p=>b('wagon-'+p.id+'-'+i,w.x+p.x,w.z+p.z,p.hx,p.hz,p.h,y+.11))
   ];
  }),
  b('porte-pilier-ouest',5.94,RAIL_GATE.z,1.30,1.24,10.22),
  b('porte-pilier-est',18.10,RAIL_GATE.z,1.50,1.24,10.22),
  b('portique-couvre-jour',RAIL_GATE.x,RAIL_GATE.z,4.76,.94,2.29,height(RAIL_GATE.x,RAIL_GATE.z)+7.53),
  b('mur-pied-ouest',-34.18,RAIL_GATE.z-1.6,5.25,1.12,8.0,-2.9),
  b('mur-retour-ouest',-17.2,RAIL_GATE.z-1.6,12.55,1.12,8.0,-2.9),
  b('mur-liaison-tour-ouest',3.65,RAIL_GATE.z,1.46,1.0,7.45,-2.94),
  b('mur-liaison-tour-est',21.1,RAIL_GATE.z,2.50,1.0,7.45,-2.94),
  b('mur-retour-est',33.95,RAIL_GATE.z-.92,4.85,1.05,9.0,-2.87),
  b('rail-commande',RAIL_PANEL.x-1.16,RAIL_PANEL.z,.42,.49,1.81),
  b('rail-fond-abri',RAIL_PANEL.x-1.315,RAIL_PANEL.z-1.58,1.50,.14,2.95),
  b('rail-montant-ouest',RAIL_PANEL.x-2.71,RAIL_PANEL.z-1.58,.22,.24,2.95),
  b('rail-montant-est',RAIL_PANEL.x+.08,RAIL_PANEL.z-1.58,.22,.24,2.95),
  b('rail-sortie',RAIL_END.x+1.85,RAIL_END.z,.50,.40,1.32)
 ];
}
export function makeRailGate(height){
 const y=height(RAIL_GATE.x,RAIL_GATE.z)-.23;
 const leaves=[-1,1].map(side=>({side,x:0,y,z:RAIL_GATE.z,hx:RAIL_GATE.half/2,hz:.43,height:RAIL_GATE.height+.23,kind:'rail-gate',surface:'metal'}));
 let progress=0,moving=false;
 function place(){for(const v of leaves)v.x=RAIL_GATE.x+v.side*(RAIL_GATE.half*.5+RAIL_GATE.retract*ease(progress));}
 function reset(open=false){progress=open?1:0;moving=false;place();}
 function start(){if(moving||progress>=1)return false;moving=true;return true;}
 function step(dt){if(!moving)return false;progress=clamp(progress+dt/RAIL_GATE.duration);if(progress>=1)moving=false;place();return true;}
 reset();
 return {leaves,reset,start,step,snapshot:()=>({progress,open:progress===1,moving})};
}
