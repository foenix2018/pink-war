// Déplacement arcade d'un véhicule de fiction dans Pink Wars. Ces unités et
// collisions appartiennent exclusivement à la carte 3D de la vallée AEGIS.
import {GRID,HIGH,SUPPORT} from './t01-vallee-data.js?v=bord-1';
import {massif,auMassif,surfaceMassif,dessusFalaise,PLAFOND} from './montagne-terrain.js?v=2';
import {resetShaheenWalk,stepShaheenWalk} from './shaheen-walk.js?v=1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=k=>k*k*(3-2*k);
const high=Uint8Array.from(atob(HIGH),c=>c.charCodeAt(0)),low=Uint8Array.from(atob(SUPPORT),c=>c.charCodeAt(0));
export const SHAHEEN_START=Object.freeze({x:-3.5,z:10.5,yaw:0});
export const SHAHEEN_FLOOR=.864,SHAHEEN_TIP=7.52,SHAHEEN_SEUIL=6.224;
export const SHAHEEN_DIM=Object.freeze({halfWidth:4.55,halfLong:6.72,altMax:30});
export const SHAHEEN_KEYS=Object.freeze(['rampe','cabine','latG','latD','trappeG','trappeD']);
const supportT=[[-1.712,-4.448],[1.712,-4.448],[-1.712,3.488],[1.712,3.488]];
// Footprint uses major visual parts, not a rectangular wall in the sky.
// Troisième valeur : garde au sol mesurée sur le modèle (nacelles à 1,77 m, nez et queue à 0,5 m), avec une marge.
const footprint=[[0,-6.5,.4],[0,6.45,.4],[-1.9,-4.8,0],[1.9,-4.8,0],[-1.9,5.1,.4],[1.9,5.1,.4],[0,0,.3],...[-4.3,4.3,-3.1,3.1].flatMap(x=>[[x,-3.66,1.55],[x,4.59,1.55]])];
const patinsC=[[-1.04,-2.16],[1.04,-2.16],[-1.04,2.29],[1.04,2.29]];
const profilC=[...patinsC.map(([x,z])=>[x,z,0]),[0,-3.85,.46],[0,3.84,.64],[0,0,.32],
 ...[-1,1].flatMap(s=>[[s*.6,-4.26,.5],[s*2.23,-1.86,.75],[s*2.14,2.17,1.06],[s*1.35,0,.74],[s*.86,3.15,.55]])];
function gridIndex(x,z){const i=Math.floor((x-GRID.x0)/GRID.step),j=Math.floor((z-GRID.z0)/GRID.step);return i<0||j<0||i>=GRID.w||j>=GRID.h?-1:j*GRID.w+i;}
export function valleySurface(x,z,sol){if(auMassif(x,z))return surfaceMassif(x,z);if(massif()&&z<14)return z<GRID.z0+.12?dessusFalaise(x,z)+.6:Math.max(dessusFalaise(x,z)+.6,sousFalaise(x,z,sol));return sousFalaise(x,z,sol);}
function sousFalaise(x,z,sol){const k=gridIndex(x,z);return k<0?Infinity:sol(x,z)+Math.max(high[k]*.1,low[k]*.01);}
export function monde(e,p){const c=Math.cos(e.yaw),s=Math.sin(e.yaw);return {x:e.x+p.x*c+p.z*s,z:e.z-p.x*s+p.z*c};}
export function local(e,p){const c=Math.cos(e.yaw),s=Math.sin(e.yaw),dx=p.x-e.x,dz=p.z-e.z;return {x:dx*c-dz*s,z:dx*s+dz*c};}
/** Pente (15° au plus) et creux sous un patin (35 cm au plus) que le train accepte à la pose. */
export const PENTE_POSE=15,CREUX_POSE=.35;
const DEG=180/Math.PI;
/** Le train s'appuie sur le plan des quatre patins : `devers` et `pente` sont ses deux tangentes (vers la droite, vers l'arrière), `y` la hauteur de l'appareil posé dessus. */
export function supportSol(e,terrain){
 const support=e.chasse?patinsC:supportT,pts=support.map(([x,z])=>monde(e,{x,z})),ys=pts.map(p=>terrain.solRoulant(p.x,p.z)),[ag,ad,rg,rd]=ys,range=Math.max(...ys)-Math.min(...ys);
 let devers=((ad+rd)-(ag+rg))/2/(support[1][0]-support[0][0]),pente=((rg+rd)-(ag+ad))/2/(support[2][1]-support[0][1]);if(range<.03)devers=pente=0;
 const h=ys.map((y,i)=>y-devers*support[i][0]-pente*support[i][1]),y=Math.max(...h),creux=y-Math.min(...h),angle=Math.atan(Math.hypot(devers,pente))*DEG;
 return {ok:ys.every(Number.isFinite)&&!pts.some(p=>terrain.bloque(p.x,p.z))&&angle<=PENTE_POSE&&creux<CREUX_POSE,y,range,devers,pente,creux,angle};
}
/** Hauteur du plancher de l'appareil incliné, au point local donné, comptée depuis son origine. */
export const penche=(e,p)=>(e.devers||0)*p.x+(e.pente||0)*p.z;
export function gardeSol(e,terrain){let y=-Infinity;for(const [x,z,garde]of (e.chasse?profilC:footprint)){const p=monde(e,{x,z});y=Math.max(y,terrain.surface(p.x,p.z)-garde-penche(e,{x,z}));}return y;}
export function libreVol(e,terrain){const g=gardeSol(e,terrain);return Number.isFinite(g)&&e.y>=g-.02;}
export function librePieton(e,p,terrain,r=.27){
 if(terrain.bloque(p.x,p.z))return false;
 for(const [x,z] of [[r,0],[-r,0],[0,r],[0,-r]])if(terrain.bloque(p.x+x,p.z+z))return false;
 const a=local(e,p);
 if(e.chasse){
  const x=Math.abs(a.x),z=a.z;
  if(x<(z<-2.24?.8:z>2.42?.88:1.41)+r&&z>-4.26-r&&z<3.7+r)return false;
  return Math.hypot(x-1.6,z+1.83)>.81+r&&Math.hypot(x-1.6,z-2.16)>.81+r;
 }
 if(Math.abs(a.x)<2.13+r&&a.z>-6.7-r&&a.z<6.45+r)return false;
 // Four nacelles retain their visible extent on the ground.
 for(const x of [-3.1,3.1])for(const z of [-3.66,4.59])if(Math.hypot(a.x-x,a.z-z)<1.17+r)return false;
 if(e.ouvrants?.rampe>.05&&Math.abs(a.x)<1.22+r&&a.z>6.2-r&&a.z<SHAHEEN_TIP+.1)return false;
 return true;
}
export function creerShaheenArcade(terrain,start=SHAHEEN_START){
 const e={...start,y:0,sol:0,vx:0,vz:0,vy:0,rotation:0,phase:'sol',mode:'pied',message:'',pied:{x:0,z:0,y:0,yaw:0,vx:0,vz:0},cabine:{x:0,z:5.7,y:SHAHEEN_FLOOR,yaw:0},ouvrants:Object.fromEntries(SHAHEEN_KEYS.map(k=>[k,0])),cibles:Object.fromEntries(SHAHEEN_KEYS.map(k=>[k,0])),spheres:{gaby:1,cara:1},transition:null,assistance:null,route:null,enchaine:null,allure:0,devers:0,pente:0};
 /** Espace libre devant l'appareil, 0 à 1 : près du sol, des arbres ou d'une paroi il reste lent et précis ; haut et dégagé, il file. */
 function aisance(){if(!terrain.vaste?.(e.x,e.z))return 0;let c=e.y-gardeSol(e,terrain);for(const t of [.7,1.5,2.5])c=Math.min(c,e.y-terrain.surface(e.x+e.vx*t,e.z+e.vz*t));if(!Number.isFinite(c))return 0;return ease(clamp((c-2.5)/20,0,1));}
 function texte(s){e.message=s;}
 /** Pose l'appareil sur le terrain tel qu'il est : patins au contact, coque inclinée comme le sol. */
 function asseoir(s=supportSol(e,terrain)){const incline=s.ok;e.devers=incline?s.devers:0;e.pente=incline?s.pente:0;e.sol=s.y;e.y=Math.max(s.y,gardeSol(e,terrain));}
 /** Tout près du sol, en descente et sans vitesse, il se met dans la pente avant de toucher ; ailleurs il revient à plat. */
 function assiette(dt,climb){
  let b=0,c=0;const vite=Math.hypot(e.vx,e.vz);
  if(climb<-.05&&vite<6){const s=supportSol(e,terrain);if(s.ok){const k=clamp((2.2-(e.y-s.y))/1.4,0,1);b=s.devers*k;c=s.pente*k;}}
  const pas=dt*.30;e.devers+=clamp(b-e.devers,-pas,pas);e.pente+=clamp(c-e.pente,-pas,pas);
 }
 function reinit(){Object.assign(e,start,{phase:'sol',mode:'pied',vx:0,vz:0,vy:0,rotation:0,transition:null,assistance:null,route:null,enchaine:null});for(const k of SHAHEEN_KEYS)e.ouvrants[k]=e.cibles[k]=0;asseoir();e.sol=e.y;if(e.chasse){e.ouvrants.cabine=e.cibles.cabine=1;e.guideC=null;}const p=monde(e,e.chasse?{x:-2.85,z:-.54}:{x:0,z:SHAHEEN_TIP+1.05});Object.assign(e.pied,p,{y:terrain.solRoulant(p.x,p.z),yaw:e.yaw,vx:0,vz:0});resetShaheenWalk(e.pied);texte('Approche du Shaheen et monte à bord.');}
 reinit();
 function ouvrir(k){
  if(e.chasse||!SHAHEEN_KEYS.includes(k)||e.transition)return false;if(e.assistance){texte('Accès en cours · attends la fin de la manœuvre.');return false;}
  if(e.phase!=='sol'&&k!=='cabine'){texte('Ouvrants extérieurs verrouillés en vol.');return false;}
  if(k==='cabine'&&e.phase!=='sol'){texte('Cabine verrouillée en vol.');return false;}
  if(k==='cabine'&&e.mode==='soute'&&Math.abs(e.cabine.z-.496)<.39&&e.cibles[k]){texte('Libère le seuil de la porte.');return false;}
  e.cibles[k]=1-e.cibles[k];return true;
 }
 function sph(id){
  if(e.chasse)return false;
  if(!['gaby','cara'].includes(id)||e.phase!=='sol'||e.transition){texte('Implantation des sphères au sol.');return false;}
  e.spheres[id]=1-e.spheres[id];e.cibles[id==='gaby'?'trappeG':'trappeD']=1;return true;
 }
 function procheRampe(){const p=local(e,e.pied);return Math.abs(p.x)<1.65&&p.z>=SHAHEEN_TIP-.18&&p.z<=SHAHEEN_TIP+2.10;}
 /** Assez près de la coque pour monter à bord, de n'importe quel côté. */
 function proche(){const p=local(e,e.pied);if(e.chasse)return Math.abs(p.x)<4.8&&Math.abs(p.z+.54)<2.2;return Math.hypot(Math.max(0,Math.abs(p.x)-4.55),Math.max(0,-6.72-p.z,p.z-SHAHEEN_TIP))<3.2;}
 /** Chemin à pied jusqu'à la rampe, le long de l'aile du côté où l'on se trouve, sinon par l'autre. */
 function chemin(){
  const p=local(e,e.pied),cote=Math.sign(p.x)||1,fin={x:0,z:SHAHEEN_TIP+1.0};
  const libre=(a,b)=>{const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(L/.15));for(let i=1;i<=n;i++){const q=monde(e,{x:lerp(a.x,b.x,i/n),z:lerp(a.z,b.z,i/n)});if(!librePieton(e,q,terrain))return false;}return true;};
  const routes=[[fin]];for(const s of [cote,-cote])for(const l of [5.35,5.75,Math.max(5.35,Math.abs(p.x))]){const suite=[{x:s*l,z:SHAHEEN_TIP+1.0},fin];routes.push([{x:s*l,z:p.z},...suite]);if(p.z<-6.8||s!==cote)routes.push([{x:p.x,z:-7.7},{x:s*l,z:-7.7},...suite]);}
  return routes.find(r=>{let a=p;return r.every(b=>{const ok=libre(a,b);a=b;return ok;});})||null;
 }
 function transition(kind,from,to,duration){e.assistance=null;e.transition={kind,from:{...from},to:{...to},t:0,duration,progress:0};e.mode='transition';}
 // Le monoplace s'aborde par le flanc, le transport par sa rampe.
 function verriere(){
  if(e.phase!=='sol'){texte('Pose le chasseur avant d’ouvrir la verrière.');return false;}
  const siege={x:0,z:-.76,y:.45,yaw:0};
  if(e.mode==='pied'){
   if(!proche()||e.pied.grounded===false){texte('Rejoins le côté du cockpit.');return false;}
   const q=local(e,e.pied);e.cote=Math.sign(q.x)||1;
   transition('monterC',{...q,y:e.pied.y-e.y-penche(e,q),yaw:e.pied.yaw-e.yaw},siege,1.16);
  }else{
   for(const s of [e.cote||1,-(e.cote||1)]){
    const q={x:s*2.85,z:-.54},p=monde(e,q),y=terrain.solRoulant(p.x,p.z);
    if(!librePieton(e,p,terrain)||!Number.isFinite(y)||Math.abs(y-e.y)>1.4)continue;
    transition('descendreC',siege,{...q,y:y-e.y-penche(e,q),yaw:0},1.16);break;
   }
   if(!e.transition){texte('Accès au sol obstrué des deux côtés.');return false;}
  }
  e.cibles.cabine=1;e.guideC=null;texte('Verrière ouverte');return true;
 }
 function action(choix=null){
  if(e.transition||e.assistance)return false;
  if(e.chasse)return verriere();
  if(e.mode==='pied'){
   if(e.pied.grounded===false){texte('Reviens au sol avant de monter.');return false;}
   if(!proche()){texte('Approche du Shaheen.');return false;}
   // Un seul appui : on rejoint la rampe, on embarque et on prend les commandes.
   e.enchaine='pilote';e.cibles.rampe=1;if(procheRampe()){e.assistance='embarquer';texte('Embarquement…');return true;}
   e.route=chemin();if(!e.route){e.enchaine=null;texte('Passage obstrué · rejoins la rampe arrière.');return false;}
   e.assistance='rejoindre';texte('Vers la rampe…');return true;
  }
  if(e.mode==='soute'){
   const objectif=choix==='sortir'?'sortir':'pilote';e.assistance=objectif;e.enchaine=null;
   texte(objectif==='pilote'?'Vers le poste pilote · passage dans la soute.':'Vers la rampe arrière · descente.');return true;
  }
  if(e.mode==='pilote'){
   if(e.phase!=='sol'){texte('Pose le Shaheen avant de quitter le poste.');return false;}
   e.assistance='quitter';e.enchaine='sortir';e.cibles.cabine=e.cibles.rampe=1;texte('Descente…');return true;
  }
  return false;
 }
 function guider(dt,input){
  const a=e.assistance;if(!a)return false;
  // The actual aisle is the only guided route. Manual stick cancels the guided walk.
  if(a==='rejoindre'){
   const q=e.pied;q.walkVelocity={x:0,z:0};if(Math.hypot(input.x||0,input.z||0)>.24){e.assistance=e.route=e.enchaine=null;return false;}
   if(procheRampe()&&Math.abs(local(e,q).x)<.9){e.route=null;e.assistance='embarquer';q.vx=q.vz=0;resetShaheenWalk(q);return true;}
   const b=e.route?.[0]&&monde(e,e.route[0]);if(!b){e.assistance=e.enchaine=null;return false;}
   const dx=b.x-q.x,dz=b.z-q.z,d=Math.hypot(dx,dz);if(d<.12){e.route.shift();return true;}
   const pas=Math.min(d,dt*4.4),n={x:q.x+dx/d*pas,z:q.z+dz/d*pas};if(!librePieton(e,n,terrain)&&librePieton(e,q,terrain)){e.assistance=e.route=e.enchaine=null;q.vx=q.vz=0;texte('Passage obstrué · rejoins la rampe arrière.');return true;}
   const but=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(but-q.yaw),Math.cos(but-q.yaw));q.yaw+=clamp(delta,-dt*7,dt*7);q.x=n.x;q.z=n.z;q.y=terrain.solRoulant(q.x,q.z);q.vx=dx/d*pas/Math.max(dt,.001);q.vz=dz/d*pas/Math.max(dt,.001);return true;
  }
  if((a==='pilote'||a==='sortir')&&Math.hypot(input.x||0,input.z||0)>.24){e.assistance=e.enchaine=null;e.cabine.vx=e.cabine.vz=0;texte('Déplacement manuel · utilise le bouton du poste voulu.');return false;}
  if(a==='embarquer'){
   if(!procheRampe()){e.assistance=e.enchaine=null;return false;}e.cibles.cabine=1;
   if(e.ouvrants.rampe>=.98){const q=local(e,e.pied);transition('embarquer',{...q,y:e.pied.y-e.y-penche(e,q),yaw:0},{x:0,z:5.66,y:SHAHEEN_FLOOR,yaw:0},1.05);}return true;
  }
  if(a==='quitter'){
   if(e.ouvrants.cabine>=.96)transition('quitterSiege',{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0},{x:0,z:1.04,y:SHAHEEN_FLOOR,yaw:Math.PI},.95);return true;
  }
  const p=e.cabine,z=a==='pilote'?1.04:5.66,ox=p.x,oz=p.z,goal=a==='pilote'?0:Math.PI;
  const step=(v,t,m)=>v+clamp(t-v,-m,m);const vite=e.enchaine?3.4:1.3;p.x=step(p.x,0,dt*1.6);p.z=step(p.z,z,dt*vite);p.y=SHAHEEN_FLOOR;
  const delta=Math.atan2(Math.sin(goal-p.yaw),Math.cos(goal-p.yaw));p.yaw+=clamp(delta,-dt*4,dt*4);p.vx=(p.x-ox)/Math.max(dt,.001);p.vz=(p.z-oz)/Math.max(dt,.001);
  if(Math.abs(p.z-z)>.025||Math.abs(p.x)>.025)return true;
  p.vx=p.vz=0;
  if(a==='pilote'){
   e.cibles.cabine=1;if(e.ouvrants.cabine>=.96)transition('siege',p,{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0},.95);else texte('Ouverture de la porte cabine…');return true;
  }
  e.cibles.rampe=1;
  if(e.ouvrants.rampe>=.98){const q=monde(e,{x:0,z:SHAHEEN_TIP+1.05});if(!librePieton(e,q,terrain)){e.assistance=null;texte('Sol de sortie obstrué. Repose le Shaheen ailleurs.');return true;}transition('sortir',{...p,yaw:Math.PI},{x:0,z:SHAHEEN_TIP+1.05,y:terrain.solRoulant(q.x,q.z)-e.y-penche(e,{x:0,z:SHAHEEN_TIP+1.05}),yaw:Math.PI},1.05);}return true;
 }
 function avancer(dt,input={}){
  dt=clamp(Number(dt)||0,0,.1);
  for(const k of SHAHEEN_KEYS){const dir=Math.sign(e.cibles[k]-e.ouvrants[k]);e.ouvrants[k]=clamp(e.ouvrants[k]+dir*dt/(k==='rampe'?.95:.6),0,1);}
  if(e.transition){
   if(e.chasse&&e.ouvrants.cabine<.98)return e;
   const t=e.transition,tau=t.progress=clamp((t.t+=dt)/t.duration,0,1),k=ease(tau);
   t.pose={x:lerp(t.from.x,t.to.x,k),z:lerp(t.from.z,t.to.z,k),y:lerp(t.from.y,t.to.y,k),yaw:lerp(t.from.yaw,t.to.yaw,k)};
   if(e.chasse)t.pose.y+=Math.sin(Math.PI*tau)*1.48;
   if(t.kind==='embarquer'||t.kind==='sortir'){
    const z=t.pose.z;
    // Once beyond the deck, the feet follow the actual hinged slope.
    t.pose.y=z<=SHAHEEN_SEUIL?SHAHEEN_FLOOR:z<=SHAHEEN_TIP?lerp(SHAHEEN_FLOOR,0,clamp((z-SHAHEEN_SEUIL)/(SHAHEEN_TIP-SHAHEEN_SEUIL),0,1)):lerp(0,t.kind==='sortir'?t.to.y:t.from.y,clamp((z-SHAHEEN_TIP)/1.05,0,1));
   }
   if(tau>=1){e.transition=null;
    if(t.kind==='monterC'){e.mode='pilote';e.cibles.cabine=0;e.moteurs=Array(4).fill(true);texte('Shaheen C · Sortie pour rejoindre la vallée');}
    if(t.kind==='descendreC'){
     e.mode='pied';e.moteurs=Array(4).fill(false);const p=monde(e,t.to);
     Object.assign(e.pied,p,{y:terrain.solRoulant(p.x,p.z),yaw:e.yaw,vx:0,vz:0});resetShaheenWalk(e.pied);texte('');
    }
    if(t.kind==='embarquer'||t.kind==='quitterSiege'){e.mode='soute';Object.assign(e.cabine,t.to,{vx:0,vz:0});if(e.enchaine){e.assistance=e.enchaine;texte(e.enchaine==='pilote'?'Vers le poste pilote…':'Vers la rampe…');}else texte('Soute · poste pilote devant, rampe derrière.');}
    if(t.kind==='siege'){e.mode='pilote';e.enchaine=null;for(const k of SHAHEEN_KEYS)e.cibles[k]=0;texte('Aux commandes · MONTER pour décoller.');}
    if(t.kind==='sortir'){e.mode='pied';e.enchaine=null;const q=monde(e,t.to);Object.assign(e.pied,q,{y:terrain.solRoulant(q.x,q.z),yaw:e.yaw+Math.PI,vx:0,vz:0});resetShaheenWalk(e.pied);texte('');}
   }
   return e;
  }
  if(guider(dt,input))return e;
  const x=clamp(input.x||0,-1,1),z=clamp(input.z||0,-1,1),turn=clamp(input.turn||0,-1,1),climb=clamp(input.climb||0,-1,1);
  if(e.mode==='pied'){
   if(input.externe)return e;                                                      // la marche est celle du jeu (sortie-pied.js)
   const p=e.pied;p.yaw+=Number.isFinite(input.lookYaw)?input.lookYaw:turn*dt*1.6;
   stepShaheenWalk(p,dt,{...input,x,z},terrain,q=>librePieton(e,q,terrain));
  }else if(e.mode==='soute'){
   const p=e.cabine;p.yaw+=Number.isFinite(input.lookYaw)?input.lookYaw:turn*dt*1.4;
   // Authoritative walkable aisle: the real seat banks constrain both sides.
   const ox=p.x,oz=p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw),nx=clamp(p.x+(x*c-z*s)*dt*1.30,-.31,.31),nz=clamp(p.z+(-x*s-z*c)*dt*1.30,.64,5.95);
   p.x=nx;p.z=nz;p.vx=(nx-ox)/Math.max(dt,.001);p.vz=(nz-oz)/Math.max(dt,.001);p.y=SHAHEEN_FLOOR;
  }else if(e.mode==='pilote'){
   if(e.phase==='sol'){
    if(climb>.08){
     if(SHAHEEN_KEYS.some(k=>e.ouvrants[k]>.01||e.cibles[k]>0)){for(const k of SHAHEEN_KEYS)e.cibles[k]=0;texte('Fermeture de tous les ouvrants · maintiens MONTER.');return e;}
     e.phase='vol';texte('Vol libre · relâche les commandes pour stationner.');
    }else return e;
   }
   // Simple arcade motion/visual interpolation only, with the same map units
   // and scene bounds as the ground simulator. No real-world drone model.
   const yaw=e.yaw+turn*dt*(1.28-.50*e.allure),n=Math.max(1,Math.hypot(x,z)),a_=aisance(),f=(8+56*(e.allure+=(a_-e.allure)*(1-Math.exp(-dt*(a_>e.allure?.95:3.2)))))/n,vx=(x*Math.cos(yaw)-z*Math.sin(yaw))*f,vz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*f,vy=climb*(3.8+11.2*e.allure);
   const k=1-Math.exp(-dt*(7-5.75*e.allure));e.vx=lerp(e.vx,vx,k);e.vz=lerp(e.vz,vz,k);e.vy=lerp(e.vy,vy,k);
   const target={...e,yaw,x:e.x+e.vx*dt,z:e.z+e.vz*dt,y:clamp(e.y+e.vy*dt,terrain.vaste?.(e.x,e.z)?-90:-10,terrain.vaste?.(e.x,e.z)?PLAFOND:SHAHEEN_DIM.altMax)};
   assiette(dt,climb);target.devers=e.devers;target.pente=e.pente;
   const floor=gardeSol(target,terrain);
   // Le versant monte devant : l'appareil l'épouse. Un arbre ou une paroi l'arrête toujours.
   if(terrain.vaste?.(e.x,e.z)&&Number.isFinite(floor)&&target.y<floor&&floor-(climb<-.05?e.y:target.y)<Math.hypot(target.x-e.x,target.z-e.z)*1.5+.04)target.y=floor+.02;
   if(libreVol(target,terrain)){e.x=target.x;e.z=target.z;e.yaw=target.yaw;e.y=target.y;}
   // Petite bosse, souche, caillou : il se soulève et passe par-dessus au lieu de rester accroché.
   else if(terrain.vaste?.(e.x,e.z)&&Number.isFinite(floor)&&floor-e.y<.6&&libreVol({...e,y:Math.max(e.y,gardeSol(e,terrain))},terrain)&&Math.hypot(e.vx,e.vz)>.3)e.y=Math.min(floor+.02,e.y+dt*3);
   else{
    // Reject only the conflicting axis or downward motion; no traversal of the visible shore or rocks.
    for(const axis of ['x','z','yaw']){const trial={...e,[axis]:target[axis]};if(libreVol(trial,terrain))e[axis]=target[axis];else{if(axis==='x')e.vx=0;if(axis==='z')e.vz=0;}}
    const g=gardeSol(e,terrain);if(climb>=0)e.y=Math.max(e.y,target.y);else if(Number.isFinite(g))e.y=Math.max(e.y>g?g:e.y,Math.min(e.y,target.y));
   }
   const sg=supportSol(e,terrain),g=gardeSol(e,terrain);e.sol=sg.y;
   // La garde se compare au plan des patins, l'appareil supposé déjà couché dans la pente.
   const couche=sg.ok?gardeSol({...e,devers:sg.devers,pente:sg.pente},terrain):g,obstacle=couche-sg.y>=.37;
   if(climb<-.05&&sg.ok&&!obstacle&&Number.isFinite(g)&&e.y<=Math.max(couche,g,sg.y)+.062){asseoir(sg);e.phase='sol';e.vx=e.vz=e.vy=0;texte(sg.angle>2.5?'Shaheen posé en pente · '+Math.round(sg.angle)+'°.':'Shaheen posé · tu peux ouvrir les accès.');}
   else if(climb<-.05&&e.y<=g+.10&&(!sg.ok||obstacle)){texte(sg.ok?'Obstacle sous l’appareil. Décale-toi pour te poser.':sg.angle>PENTE_POSE?'Pente trop forte · '+Math.round(sg.angle)+'°, '+PENTE_POSE+'° au plus. Décale-toi.':'Sol trop accidenté sous les patins. Décale-toi.');e.vy=0;}
  }
  return e;
 }
 return {e,reinit,ouvrir,sph,action,avancer,procheRampe,proche};
}
