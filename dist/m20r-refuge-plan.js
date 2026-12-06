import {VEILLE,VEILLE_DECKS,VEILLE_SOLIDS,VEILLE_FIXTURES} from './m20r-veille-plan.js';
import {ARCHIVE,ARCHIVE_DECKS,ARCHIVE_SOLIDS,ARCHIVE_FIXTURES} from './m20r-archive-plan.js';
import {PINK,PINK_DECKS,PINK_FIXTURES,PINK_SOLIDS} from './m20r-pink-plan.js';
import {RELAY,RELAY_DECKS,RELAY_FIXTURES,RELAY_SOLIDS} from './m20r-relay-plan.js';
import {GALLERY,GALLERY_DECKS,GALLERY_FIXTURES,GALLERY_SOLIDS} from './m20r-gallery-plan.js';
// The first room of the rebuild uses new coordinates and an independent save.
export const REFUGE=Object.freeze({
 start:{x:-2.8,z:12.5,yaw:.12},desk:{x:-8.05,z:3.34,r:2.33},
 panel:{x:-2.05,z:-13.34,r:2.10},finish:{x:1.55,z:-21.55,r:2.0},
 door:{x:1.55,z:-16.03,w:4.15,h:4.22},depth:13.6
});
export const DECKS=Object.freeze([
 {id:'quai',x0:-15.25,x1:4.15,z0:-16.62,z1:16.45},
 {id:'seuil',x0:-.60,x1:3.70,z0:-24.2,z1:-16.0}
]);
export const FIXTURES=Object.freeze([
 {id:'desk',x:-8.05,z:3.34,hx:1.42,hz:.66},
 {id:'radio',x:-11.35,z:3.24,hx:.64,hz:.49},
 {id:'cot',x:-12.93,z:8.21,hx:.57,hz:1.29},
 {id:'cot2',x:-10.98,z:8.21,hx:.57,hz:1.29},
 {id:'supply',x:-12.46,z:-1.55,hx:1.37,hz:.65},
 {id:'spares',x:-13.14,z:-8.57,hx:1.18,hz:2.33},
 {id:'medical',x:-10.73,z:-7.05,hx:1.08,hz:.56},
 {id:'partition',x:-14.33,z:5.09,hx:.12,hz:3.88},

 {id:'panel',x:-2.05,z:-13.34,hx:.41,hz:.37},
 {id:'finish',x:3.26,z:-21.52,hx:.32,hz:.42}
]);
const obstruction=(id,x,z,hx,hz)=>({id,x,z,hx,hz});
const gate=REFUGE.door;
const north0=-15.25,north1=gate.x-gate.w/2,north2=gate.x+gate.w/2,north3=4.15;
export const SHELL=Object.freeze([
 obstruction('garde-fosse',4.04,.04,.14,16.60),
 obstruction('mur-arriere',-5.62,16.39,9.73,.27),
 obstruction('mur-ouest',-15.15,.04,.29,16.62),
 obstruction('sas-ouest',(north0+north1)/2,gate.z,(north1-north0)/2,.33),
 obstruction('sas-est',(north2+north3)/2,gate.z,(north3-north2)/2,.33),
 obstruction('bride-seuil-ouest',-.57,-20.4,.15,3.98),
 obstruction('bride-seuil-est',3.65,-20.4,.15,3.98)
]);
const floorZones=[...DECKS,...GALLERY_DECKS,...RELAY_DECKS,...PINK_DECKS,...ARCHIVE_DECKS,...VEILLE_DECKS],solidZones=[...SHELL,...FIXTURES,...GALLERY_SOLIDS,...GALLERY_FIXTURES,...RELAY_SOLIDS,...RELAY_FIXTURES,...PINK_SOLIDS,...PINK_FIXTURES,...ARCHIVE_SOLIDS,...ARCHIVE_FIXTURES,...VEILLE_SOLIDS,...VEILLE_FIXTURES];
export const cover=(x,z)=>floorZones.some(d=>x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1);
function clear(x,z,open,galleryOpen,relayOpen,pinkOpen,archiveOpen,veilleOpen,r=.29){
 const test=b=>Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r;
 return cover(x,z)&&!solidZones.some(test)&&(open||!test(obstruction('herse',gate.x,gate.z,gate.w*.5,.33)))&&(galleryOpen||!test(obstruction('herse-galerie',GALLERY.gate.x,GALLERY.gate.z,GALLERY.gate.w*.5,.41)))&&(relayOpen||!test(obstruction('herse-relais',RELAY.gate.x,RELAY.gate.z,RELAY.gate.w*.5,.60)))&&(pinkOpen||!test(obstruction('herse-pink',PINK.gate.x,PINK.gate.z,PINK.gate.w*.5,.49)))&&(archiveOpen||!test(obstruction('herse-archives',ARCHIVE.gate.x,ARCHIVE.gate.z,ARCHIVE.gate.w*.5,.5)))&&(veilleOpen||!test(obstruction('herse-dernière-ligne',VEILLE.gate.x,VEILLE.gate.z,VEILLE.gate.w*.5,.45)));
}
export function moveRefuge(p,dx,dz,open,galleryOpen=false,relayOpen=false,pinkOpen=false,archiveOpen=false,veilleOpen=false){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.13));
 for(let k=0;k<n;k++){
  if(clear(p.x+dx/n,p.z,open,galleryOpen,relayOpen,pinkOpen,archiveOpen,veilleOpen))p.x+=dx/n;
  if(clear(p.x,p.z+dz/n,open,galleryOpen,relayOpen,pinkOpen,archiveOpen,veilleOpen))p.z+=dz/n;
 }
}
export function createRefuge(initial=0){
 let step=Number.isInteger(initial)&&initial>=0&&initial<=20?initial:0;
 let progress=step>=2?1:0,powerProgress=step>=4?1:0,galleryProgress=step>=5?1:0;
 let relayCharge=step>=7?1:0,relayGate=step>=8?1:0;
 let pinkCharge=step>=10?1:0,blueCharge=step>=11?1:0,pinkGate=step>=12?1:0;
 let archiveGate=step>=15?1:0,veilleGate=step>=19?1:0;
 const near=(p,site)=>!!site&&Math.hypot(p.x-site.x,p.z-site.z)<site.r;
 const target=()=>step===0?REFUGE.desk:step===1?REFUGE.panel:step===2&&progress>=.54?REFUGE.finish:
   step===3?GALLERY.breaker:step===4&&powerProgress>=.97?GALLERY.release:step===5&&galleryProgress>=.54?GALLERY.checkpoint:
   step===6?RELAY.console:step===7&&relayCharge>=.99?RELAY.channel:step===8&&relayGate>=.54?RELAY.checkpoint:
   step===9?PINK.pinkConsole:step===10&&pinkCharge>=.98?PINK.blueConsole:step===11&&blueCharge>=.98?PINK.release:step===12&&pinkGate>=.54?PINK.checkpoint:step===13?ARCHIVE.read:step===14?ARCHIVE.copy:step===15&&archiveGate>=.76?ARCHIVE.finish:step===16?VEILLE.monuments[0]:step===17?VEILLE.monuments[1]:step===18?VEILLE.release:step===19&&veilleGate>=.78?VEILLE.finish:null;
 return {
  tick(dt){const d=Math.max(0,dt||0);
   if(step>=2)progress=Math.min(1,progress+d/2.55);
   if(step>=4)powerProgress=Math.min(1,powerProgress+d/1.82);
   if(step>=5)galleryProgress=Math.min(1,galleryProgress+d/2.64);
   if(step>=7)relayCharge=Math.min(1,relayCharge+d/3.15);
   if(step>=8)relayGate=Math.min(1,relayGate+d/3.02);
   if(step>=10)pinkCharge=Math.min(1,pinkCharge+d/2.20);
   if(step>=11)blueCharge=Math.min(1,blueCharge+d/2.20);
   if(step>=12)pinkGate=Math.min(1,pinkGate+d/2.82);
   if(step>=15)archiveGate=Math.min(1,archiveGate+d/2.64);
   if(step>=19)veilleGate=Math.min(1,veilleGate+d/2.71);
  },
  interact(p){if(!near(p,target()))return false;++step;return true;},near(p){return near(p,target());},
  get progress(){return progress;},get stage(){return step;},get open(){return progress>=.54;},
  get powered(){return powerProgress>=.97;},get powerProgress(){return powerProgress;},
  get galleryProgress(){return galleryProgress;},get galleryOpen(){return galleryProgress>=.54;},
  get relayCharge(){return relayCharge;},get relayReady(){return relayCharge>=.99;},get relayGate(){return relayGate;},get relayOpen(){return relayGate>=.54;},
  get pinkCharge(){return pinkCharge;},get blueCharge(){return blueCharge;},get pinkReady(){return pinkCharge>=.98&&blueCharge>=.98;},
  get pinkGate(){return pinkGate;},get pinkOpen(){return pinkGate>=.54;},
  get archiveGate(){return archiveGate;},get archiveOpen(){return archiveGate>=.76;},optional(p){return step>=13&&near(p,ARCHIVE.side);},
  get veilleGate(){return veilleGate;},get veilleOpen(){return veilleGate>=.78;}
 };
}
