// Fixed on the actual HELIX deck. This module is presentation only, not a component of the mission controller.
export const KESSLER_MARK=Object.freeze({x:-132.0,y:12,z:-39.0,yaw:1.04});
export const CONVERGENCE_CHOICE=Object.freeze([
 {at:0.65,end:5.0,speaker:'KESSLER',key:'integrite',text:'J’ai donné à ORDRE le pouvoir de décider. Je n’ai pas compris ce que je lui abandonnais.'},
 {at:5.4,end:10.1,speaker:'KESSLER',key:'services',text:'Coupez le cœur et vous coupez l’eau, l’énergie et les soins pour ceux qui restent.'},
 {at:10.55,end:14.6,speaker:'LYLU',key:'separer',text:'Alors on sépare les réseaux. On ne laisse personne derrière.'},
 {at:15.10,end:20.9,speaker:'GHJU',key:'separer',text:'On reprend la main sans détruire ce qui les maintient en vie.'}
].map(Object.freeze));
const curve=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export function convergenceChoiceAt(seconds,reduced=false){
 const t=Math.max(0,seconds),line=CONVERGENCE_CHOICE.find(x=>t>=x.at&&t<x.end)||null;
 const extension=curve(5.1,6.6,t)*(1-curve(9.2,10.6,t));
 return {line,lit:t>=5.1&&t<12?'services':t>=12?'separer':'integrite',indicate:extension,breath:reduced?0:Math.sin(t*2.48)*.024,showScene:t<22};
}
export const HELIX_SYNOPTIC=Object.freeze({x:-134.48,y:12,z:-40.54,yaw:.35});
// Only the actual display and its two feet contribute collision. The
// open space between stands remains passable and the central path is clear.
export function helixSynopticCollisions(){
 const p=HELIX_SYNOPTIC,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const at=(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];
 return [
  ...[-.54,.54].map(a=>{const [x,z]=at(a,-.16);return {kind:'pied du synoptique HELIX',x,z,y:12,hx:.15,hz:.24,height:1.75,collisionYaw:p.yaw,navPad:.07};}),
  (()=>{const [x,z]=at(0,-.10);return{kind:'synoptique HELIX',x,z,y:13.12,hx:.91,hz:.13,height:1.18,collisionYaw:p.yaw,navPad:.05};})()
 ];
}
export const HELIX_SERVICE_RACKS=Object.freeze([
 {x:-136.38,z:-38.23,label:'EAU'},
 {x:-136.38,z:-39.86,label:'ÉNERGIE'},
 {x:-136.38,z:-42.34,label:'SOINS'}
].map(Object.freeze));
export function helixServiceRackCollisions(){return HELIX_SERVICE_RACKS.map(r=>({kind:'baie de services HELIX',x:r.x,z:r.z,y:12,hx:.50,hz:.50,height:2.40,navPad:.08}));}
