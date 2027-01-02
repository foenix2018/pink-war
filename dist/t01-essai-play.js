import {showMissionInterruption} from './mission-outcome.js';
import {compressValleyMaps} from './vallee-astc.mjs?v=1';
import {createHangarInterlock,createHangarTerrain,mapTransfer,parked,valleeAvecSas,VALLEY_GATE,PARK} from './hangar-drive-physics.js?v=grand-hall-2';
import {makeHangarWorld,makeExteriorGate} from './hangar-drive-world.js?v=vallee-astc-1-b03';
import {readHangarTrip,hangarReturnURL,finishHangarTrip,crossVehicleScene,hangarLoading} from './aegis-hangar-passage.js?v=grand-hall-2';
// Essai du T-01 : le simulateur du banc R&D rejoue le relief de la vallée AEGIS (ou de l'île d'essai historique). On conduit (électrique, propulsion), on passe au poste de tir,
// on implante Gaby (bouclier) et Cara (tourelle stabilisée). Aucune conséquence sur la campagne : rien n'est enregistré hors la vue choisie.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js?v=montagne-2';
import {creerEffets} from './i3-fx.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createPinkWarsInput} from './level2-input.js?v=i2-right-3';
import {createTouchOrbit,TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {normalizeMissionQuality,appendMissionQuality} from './mission-quality.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {creerConduite} from './t01-conduite.js?v=4x4-1';
import {creerPieton,choisirSortie,choisirMontee,posteVise,pietonLibre,choisirApproche,trajetAcces,positionAcces} from './t01-embarquement.js?v=hud-compact-1-pied-1';
import {creerTourelle,creerProtection,cibleAssistee,CANON} from './t01-tourelle.js';
import {lireGLB,monterVehicule,poserEssai,T01_ROUTE,T01_ESSAI,OEIL,PIVOT,MAT} from './t01-vehicule.js?v=5-saut';
import {monterHudT01} from './t01-hud.js?v=icones-1-hud-compact-1';
import {createT01Person,t01Outfit} from './t01-personnage.js?v=hud-compact-1-pied-1';
import {creerSonsT01} from './t01-sons.js?v=2';
import {massif,chargerMontagne,dansCarte,lieuMassif,MARGE} from './montagne-terrain.js?v=2';

/** Monte le T-01. Sans `hote` : page d'essai autonome. Avec `hote` (sortie-monde.js) : même jeu dans le monde du refuge, avec son moteur, son terrain et son sas. */
export async function monterJeuT01(hote=null){
const $=id=>hote?hote.element(id):document.getElementById(id),params=hote?.params??new URLSearchParams(location.search),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tour=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Le banc R&D ouvre la vallée libre devant la planque; l'île historique reste accessible par ?terrain=ile.
const hero=params.get('character')==='lylu'?'lylu':'ghju',bleu=hero==='lylu',sienne=bleu?'cara':'gaby',quality=normalizeMissionQuality(params.get('quality'))||'auto';
const hangarTrip=hote?null:readHangarTrip(sessionStorage,params,hero,'t01'),hangarMode=hangarTrip?.segment==='hangar'&&params.get('terrain')==='hangar';
const lock=hangarTrip?createHangarInterlock('t01',{interior:!!hangarMode,entry:hangarMode?(hangarTrip.direction==='in'?'return':'park'):'outbound'}):null;
const vallee=params.get('terrain')!=='ile',rawTerrain=hote?hote.terrain:hangarMode?createHangarTerrain('t01',lock):vallee?await import('./t01-vallee-terrain.js?v=hud-compact-1-pied-1'):await import('./t01-terrain.js?v=2');
const terrain=hangarTrip&&!hangarMode?valleeAvecSas(rawTerrain,lock):rawTerrain;
const {DEPART,solTerrain,solRoulant,adherence,matiere,bloque,impactSol,impactVolume}=terrain;
const {CIBLES,PLOTS,impact,siteMini}=vallee?await import('./t01-vallee-plan.js?v=bord-1'):await import('./t01-plan.js?v=2');
const RELIEF=new URL('./assets/vallee/vallee-coeur.glb.gz?v=1',import.meta.url);
let selectedOutfit=t01Outfit(params.get('suit'));const abrite=()=>hote?hote.abrite(poste==='pied'?p:e):!!hangarMode;
let hangarWorld=null,montagne=null;const hangarReveal=hangarLoading(hangarTrip?.motion?hangarTrip:null,$('load'));
const reglages=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}})();
const scene=hote?hote.groupe:new T.Scene(),keys=new Set(),v3=()=>new T.Vector3();
let renderer,camera,profile,rendu,mer,air,fx,engin,essai,hud,pause,civil=null,audio=null,vue=readPreferredView();
let enJeu=false,enPause=false,quitte=false,poste='pilote',temps=0,zoomVoulu=0,zoom=1,secousse=0,ditFin=0,chocHud=0,abattues=0,plots=0,tir=false,souris=null,verrou=null,capCamera=0,montee=0,leve=0,fov=64;
const conduite=creerConduite({sol:solRoulant,adherence,bloque,transmission4x4:true,rouesTerrain:true}),e=conduite.etat,tourelle=creerTourelle(),protection=creerProtection();
const terrainPied={sol:solRoulant,bloque},pieton=creerPieton(terrainPied,e),p=pieton.etat;
let aPied=null;   // sortie depuis le refuge : la marche est celle du jeu (sortie-pied.js)
let transition=null,approche=null,demandeDescente=false,saut=false,tirsTotal=0;
const regard={yaw:0,pitch:0,repos:9},visee={yaw:0,pitch:0};
const SOLEIL=v3().set(-.43,.20,.88).normalize(),lampe=new T.DirectionalLight(0xffa884,2.1),voute=new T.HemisphereLight(0xa890c8,0x40303a,1.5);

const planqueURL=()=>{if(hangarTrip)return hangarReturnURL(hangarTrip);const q=new URLSearchParams({character:hero,entrance:'rd',suit:String(selectedOutfit)});if(params.get('renderer')==='webgl')q.set('renderer','webgl');return './planque.html?'+appendMissionQuality(q,quality);};
function son(){if(reglages.sound===false)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=window.__PINKWAR_BOOT_AUDIO||new A();void sons.preparer();void audio.resume().catch(()=>{});}catch{}}
const sons=creerSonsT01(()=>reglages.sound!==false?audio:null);
const hangarReady=()=>poste==='pied'&&!approche&&(hote?hote.rentrer(p,e):!!hangarMode&&parked('t01',e)&&Math.hypot(p.x-e.x,p.z-e.z)>6.6);
function crossing(previous){if(!hangarTrip||poste!=='pilote'||quitte||!lock.crossing(previous,e))return;const target=hangarMode?'vallee':'hangar',motion=mapTransfer('t01',e,target),t=crossVehicleScene(sessionStorage,hangarTrip,target,motion,{gaby:!!engin.postes.gaby.voulu,cara:!!engin.postes.cara.voulu});if(!t)return;quitte=true;relacher();sons.taire();$('voile').classList.add('noir');setTimeout(()=>location.assign(t.url),420);}
function dire(t,duree=4){if(hote&&!enJeu)return;writeText($('t01-dit'),t);writeHidden($('t01-dit'),!t);ditFin=temps+duree;}
const vibrer=ms=>{if(reglages.vibration!==false)try{navigator.vibrate?.(ms);}catch{}};
function secouerManette(fort,ms){try{const g=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected);g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:fort,weakMagnitude:fort*.7}).catch?.(()=>{});}catch{}}
const implantee=id=>!!engin?.postes[id].voulu&&engin.postes[id].k>.98;

// ---- actions communes au tactile, au clavier et à la manette
function posteActif(n){
 poste=n;approche=null;demandeDescente=false;transition=null;tir=false;zoomVoulu=0;verrou=null;
 if(n==='tireur'){visee.yaw=e.yaw;visee.pitch=-.02;dire('Poste arrière · canon prêt à l’extension.',3);}
 else{Object.assign(regard,{yaw:0,pitch:0,repos:9});dire('Au volant · transmission intégrale 4×4.',3);}
 sons.coup('servo',.5,.8);
}
function accesVehicule(n=null){
 if(transition||hangarMode&&n==='tireur')return;
 if(poste==='pied'){
  n=hangarMode?'pilote':n||posteVise(e,p);if(!n){dire('Approche du T-01.',2);return;}
  const choix=choisirMontee(e,p,n,terrainPied);
  if(!choix){approche=choisirApproche(e,p,n,terrainPied);if(!approche)dire('Pas d’accès libre de ce côté · fais le tour du T-01.',3);return;}approche=null;
  engin.poser(e);engin.racine.updateMatrixWorld(true);engin.beginMontage();
  const loc=engin.caisse.worldToLocal(v3().set(p.x,p.elevation,p.z)),siege=engin.seatPose(choix.poste);
  aPied?.monter();
  transition={entre:true,poste:choix.poste,sortie:choix,parcours:trajetAcces(siege,loc,choix.edge),t:0,yaw:tour(p.yaw-e.yaw)};
 }else{
  if(Math.abs(e.u)>.35||Math.abs(e.w)>.25){demandeDescente=true;dire('Arrêt du véhicule avant de descendre…',2);return;}
  const choix=choisirSortie(e,poste,terrainPied);
  if(!choix){demandeDescente=false;dire('Pas d’accès sûr ici. Déplace le véhicule.',3);return;}
  const n=poste;engin.poser(e);engin.racine.updateMatrixWorld(true);engin.beginMontage();
  const loc=engin.caisse.worldToLocal(v3().set(choix.x,choix.y,choix.z)),siege=n==='tireur'?engin.seatPose(n,tourelle.azimut):engin.seatPose(n);
  const position=engin.personne?.root.position;if(position){siege.x=position.x;siege.y=position.y;siege.z=position.z;}
  transition={entre:false,poste:n,sortie:choix,parcours:trajetAcces(siege,loc,choix.edge),t:0,yaw:n==='tireur'?tourelle.azimut:0};
 }
 const duree=engin.personne?.motion?.accessDuration(transition.poste,transition.entre)||0;
 transition.parcours.duration=Math.max(transition.parcours.duration,duree);
 demandeDescente=false;poste='transition';tir=false;zoomVoulu=0;verrou=null;relacherTactile();sons.coup('verrou',.3,.8);
}
function actualiserAcces(dt){
 if(!transition)return;
 const t=transition;t.t=Math.min(t.parcours.duration,t.t+dt);const k=t.t/t.parcours.duration,pos=positionAcces(t.parcours,k,t.entre);
 const edge=t.sortie.edge;
 // The captured take itself carries the turn. Use a frame aligned with the vehicle;
 // rear climb is on the side step or tailgate, and the right-hand take is mirrored.
 const mocap=engin.personne?.motion?.accessDuration(t.poste,t.entre)>0;
 let cap=t.yaw*(1-k);
 if(mocap){
  if(t.poste==='pilote')cap=0;
  else if(t.entre)cap=edge==='rear'?(-Math.PI/2)*k:edge==='right'?Math.PI/2:-Math.PI/2;
  else cap=tour(t.yaw)*(1-Math.min(1,k*4))+(edge==='rear'?Math.PI/2*k:0);
 }
 engin.animerAcces(temps,dt,pos,cap,{poste:t.poste,entre:t.entre,edge,progress:k});
 if(k>=1){
  if(t.entre)posteActif(t.poste);
  else{engin.finDescente();pieton.poser(t.sortie,e.yaw);transition=null;poste='pied';aPied?.descendre();}
 }
}
function changerVue(n){vue=n==='third'?'third':'fps';savePreferredView(vue);return true;}
function implanter(id,muet=false){
 const oui=!engin.postes[id].voulu;engin.implanter(id,oui);sons.coup('verrou',.5,oui?1:.8);if(muet)return;
 dire(oui?(id==='gaby'?'Gaby rejoint son logement, côté droit : bouclier.':'Cara rejoint son logement, côté gauche : tourelle stabilisée.'):(id==='gaby'?'Gaby quitte son logement. Le bouclier est coupé.':'Cara quitte son logement. La tourelle redevient manuelle.'),4);
}
function action(k){
 son();if(k==='pause')return basculerPause();if(!enJeu||enPause||quitte)return;
 if(k==='poste')accesVehicule();else if(k==='avant'&&poste==='pied')accesVehicule('pilote');else if(k==='arriere'&&poste==='pied')accesVehicule('tireur');else if(k==='jump'&&poste==='pied')saut=true;else if(k==='crouch'&&poste==='pied')p.crouched=!p.crouched;else if(k==='vue')changerVue(vue==='fps'?'third':'fps');else if(k==='gaby'||k==='cara')implanter(k);
 else if(k==='esp'){e.antipatinage=!e.antipatinage;dire(e.antipatinage?'Antipatinage actif : le couple s’adapte à l’adhérence.':'Antipatinage coupé : les roues peuvent patiner et l’engin peut dériver.',4);}
 else if(k==='zoom'&&poste==='tireur')zoomVoulu=(zoomVoulu+1)%CANON.zooms.length;
}
function basculerPause(){if(!enJeu||quitte)return;if(pause.isOpen)pause.hide();else pause.show();}
function relacherTactile(){hud?.relacher();if(doigt!==null){orbite.end(doigt);doigt=null;}geste.dx=geste.dy=0;}
function relacher(){keys.clear();relacherTactile();souris=null;tir=false;if(document.pointerLockElement)document.exitPointerLock?.();}
function recommencer(){
 relacher();transition=null;approche=null;demandeDescente=false;saut=false;engin.beginMontage();conduite.poser(DEPART.x,DEPART.z,DEPART.yaw);tourelle.remettre();protection.reparer();essai.remettre();fx.vider();Object.assign(regard,{yaw:0,pitch:0,repos:9});poste='pilote';abattues=plots=tirsTotal=0;zoomVoulu=0;zoom=1;tir=false;verrou=null;capCamera=e.yaw;e.antipatinage=true;e.charge=.86;
 for(const id of ['gaby','cara'])engin.implanter(id,params.has(id)?params.get(id)==='1':id===sienne);
 const bord=['gaby','cara'].filter(id=>engin.postes[id].voulu).map(id=>id==='gaby'?'Gaby':'Cara');dire((vallee?'Vallée AEGIS · exploration libre. ':'Simulateur du banc R&D. ')+(bord.length>1?'Gaby et Cara sont à bord. ':bord.length?bord[0]+' est à bord. ':'Aucune sphère à bord. ')+'Propulsion électrique : relâche l’accélérateur pour ralentir.',7);
}
async function quitter(){if(quitte)return;if(hote){hote.sortir();return;}if(hangarTrip&&!hangarReady()){if(pause.isOpen)pause.hide();dire(hangarMode?'Gare le T-01 à sa place, descends et éloigne-toi pour retrouver la planque.':'Conduis jusqu’à la porte extérieure et franchis-la.',6);return;}if(hangarTrip)finishHangarTrip(sessionStorage,hangarTrip,{gaby:!!engin.postes.gaby.voulu,cara:!!engin.postes.cara.voulu},{x:p.x,z:p.z,y:p.elevation,yaw:p.yaw});quitte=true;relacher();sons.taire();$('voile').classList.add('noir');await new Promise(r=>setTimeout(r,480));location.assign(planqueURL());}

// ---- commandes : volant et pédales analogiques. Manette : R2 accélère, L2 freine, stick gauche tourne, Croix = frein à main.
const orbite=createTouchOrbit({swipe:true});let doigt=null;const geste={dx:0,dy:0};
function lire(dt,c){
 const g=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected&&p.mapping==='standard'),t=hud.commandes,k=(...l)=>l.some(x=>keys.has(x))?1:0,ax=v=>Math.abs(v)<.09?0:Math.sign(v)*Math.pow((Math.abs(v)-.09)/.91,1.3);
 const droite=k('KeyD','ArrowRight'),gauche=k('KeyA','KeyQ','ArrowLeft'),haut=k('KeyW','KeyZ','ArrowUp'),bas=k('KeyS','ArrowDown');
 const lateral=clamp(droite-gauche+t.volant+(g?ax(g.axes[0]):0),-1,1),stick=t.avance+(g?-ax(g.axes[1]):0);
 const r2=g?.buttons[7]?.value||0,l2=g?.buttons[6]?.value||0,vertical=!(haut||bas||r2>.05||l2>.05||t.gaz>.05||t.frein>.05)?stick:0;
 return {lateral,avance:clamp(haut-bas+stick,-1,1),gaz:clamp(Math.max(haut,r2,t.gaz,vertical),0,1),frein:clamp(Math.max(bas,l2,t.frein,-vertical),0,1),main:!!(k('Space')||t.main||g?.buttons[0]?.pressed),
  feu:!!(t.feu||c.fire||k('Mouse0','Enter')||r2>.35),vise:!!(k('Mouse2')||l2>.35)};
}
function tournerRegard(dx,dy){
 if(poste==='pied'){p.yaw=tour(p.yaw-dx);p.pitch=clamp(p.pitch-dy,-.68,.64);}
 else if(poste==='transition')return;
 else if(poste==='tireur'){const k=1/Math.max(1,zoom*.85);visee.yaw-=dx*k;visee.pitch=clamp(visee.pitch-dy*k,-.62,.62);}
 else{regard.yaw=clamp(regard.yaw-dx,-2.7,2.7);regard.pitch=clamp(regard.pitch-dy,vue==='fps'?-.62:-.35,.7);regard.repos=0;}
}

// ---- tir
const bouche=v3(),axe=v3(),tmp=v3(),but=v3(),qi=new T.Quaternion();
function pointer(dt){
 const cara=implantee('cara'),occupe=poste==='tireur';
 let az=0,site=0;verrou=null;
 if(occupe){
  tmp.set(-Math.sin(visee.yaw)*Math.cos(visee.pitch),Math.sin(visee.pitch),-Math.cos(visee.yaw)*Math.cos(visee.pitch));
  if(cara){
   // Cara : la visée est tenue dans le monde, quels que soient la pente et les cahots ; une cible proche de l'axe est suivie.
   but.copy(PIVOT);but.y+=MAT;engin.caisse.localToWorld(but);verrou=cibleAssistee(camera.position,tmp,essai.cibles,CANON.aimant/Math.max(1,zoom*.7));
   const loin=verrou?null:impact(camera.position,tmp,CANON.portee,[]);tmp.set(verrou?verrou.x:loin.x,verrou?verrou.y:loin.y,verrou?verrou.z:loin.z).sub(but).normalize();
   engin.caisse.getWorldQuaternion(qi).invert();tmp.applyQuaternion(qi);az=Math.atan2(-tmp.x,-tmp.z);site=Math.asin(clamp(tmp.y,-1,1));
  }else{az=tour(visee.yaw-e.yaw);site=visee.pitch;}
 }
 site=Math.max(site,siteMini(tourelle.azimut));tourelle.pointer(dt,az,site,cara);engin.viser(tourelle.azimut,tourelle.site,occupe,dt);
}
function tirer(n){
 tirsTotal+=n;
 for(let i=0;i<n;i++){
  engin.bouche(bouche,axe);const d=.0016+(implantee('cara')?0:.004);axe.x+=(Math.random()-.5)*d;axe.y+=(Math.random()-.5)*d;axe.z+=(Math.random()-.5)*d;axe.normalize();
  const h=impact(bouche,axe,CANON.portee,essai.cibles);engin.tirer();sons.canon(bouche,camera.position,camera.quaternion,.94+Math.random()*.1);secousse=Math.max(secousse,.012);secouerManette(.25,60);
  fx.trait(bouche,h,{couleur:bleu?0x7cc4ff:0xff7ab8,vitesse:210,longueur:4.4,epaisseur:.06});fx.flash(bouche.x,bouche.y,bouche.z,.8,bleu?0x9fd2ff:0xffa6d0);
  if(h.genre==='vide')continue;fx.bouffee(h.x,h.y,h.z,{n:h.genre==='sol'?4:2,taille:.5,couleur:h.genre==='sol'?0x7a6a58:0x77777c,feu:3,vy:1.6,duree:.8});
  if(h.cible){sons.coup('touche',.55,.9+Math.random()*.2);if(essai.frapper(h.cible,CANON.degats)){abattues++;vibrer(25);dire('Cible abattue · '+abattues+(abattues>1?' touchées':' touchée'),2);}}
 }
}

// ---- caméras
const rayonCaisse=new T.Ray(),boiteCaisse=new T.Box3(v3().set(-1.12,-.05,-2.65),v3().set(1.12,2.25,2.65)),camA=v3(),camB=v3(),camH=v3();
const oeil=v3(),qv=new T.Quaternion(),qr=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),cible=v3(),loin=v3();
function placerCamera(dt){
 const portrait=camera.aspect<1,V=Math.abs(e.u);zoom+=((poste==='tireur'?CANON.zooms[zoomVoulu]:1)-zoom)*(1-Math.exp(-dt*12));
 if(poste==='transition'||poste==='pied'){
  let y=p.yaw,pi=p.pitch,hauteur=p.crouched?1.07:1.62;
  if(poste==='transition'){
   y=e.yaw;pi=0;const h=engin.personne?.root;if(h)h.getWorldPosition(cible);else cible.set(e.x,e.y,e.z);hauteur=1.24;cible.y+=hauteur;
  }else cible.set(p.x,p.elevation+hauteur,p.z);
  eu.set(pi,y,0);camera.quaternion.setFromEuler(eu);
  if(poste==='pied'&&vue==='fps'){camera.position.copy(cible);camera.fov=portrait?82:68;}
  else{const d=poste==='transition'?3.4:2.9;loin.set(cible.x+Math.sin(y)*d+Math.cos(y)*.6,cible.y+.48,cible.z+Math.cos(y)*d-Math.sin(y)*.6);retenir(cible,loin,.22);if(poste==='pied')retenirCaisse(cible,loin);camera.position.copy(loin);camera.up.set(0,1,0);camera.lookAt(cible.x,cible.y-.38,cible.z);camera.fov=portrait?78:62;}
 }else if(poste==='tireur'){
  // L'œil tourne avec la visée autour du mât : à la première personne juste derrière les poignées, sinon au-dessus de l'épaule.
  const fps=vue==='fps',R=fps?.60:3.3,H=fps?.50:1.05;cible.copy(PIVOT);cible.y+=MAT*engin.mat+H;engin.caisse.localToWorld(cible);
  eu.set(visee.pitch,visee.yaw,0);camera.quaternion.setFromEuler(eu);
  // Même hauteur d'œil pour les deux héros : penchés derrière les poignées, le canon reste dans le champ.
  if(fps)camera.position.copy(cible).add(loin.set(Math.sin(visee.yaw)*R,0,Math.cos(visee.yaw)*R));
  else{loin.set(.55,0,R).applyQuaternion(camera.quaternion).add(cible);retenir(cible,loin,.3);camera.position.copy(loin);}
  fov=(portrait?74:62);camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)/zoom)*180/Math.PI;
 }else if(vue==='fps'){
  oeil.set(OEIL.x,OEIL.y,OEIL.z);oeil.x-=clamp(e.ay,-6,6)*.004;engin.caisse.localToWorld(oeil);engin.caisse.getWorldQuaternion(qv);qr.setFromEuler(eu.set(regard.pitch-.015,regard.yaw+clamp(e.braquage,-.4,.4)*.22,0));
  camera.position.copy(oeil);camera.quaternion.copy(qv).multiply(qr);camera.fov=(portrait?84:70)+Math.min(8,V*.28);
 }else{
  // Suiveuse : elle regarde là où l'engin va, pas seulement là où il pointe.
  const cap=e.yaw+(V>2?clamp(Math.atan2(e.w,Math.max(2,V)),-.7,.7)*Math.sign(e.u||1)*.55:0);capCamera+=tour(cap-capCamera)*(1-Math.exp(-dt*(3.2+V*.12)));montee+=(solTerrain(e.x,e.z)-montee)*(1-Math.exp(-dt*7));
  const y=capCamera+regard.yaw,p0=clamp(.20-regard.pitch*.9,-.05,1.1),D=(portrait?8.6:7.0)+Math.min(1.8,V*.075);cible.set(e.x,montee+1.75,e.z);
  // Mur ou porte juste derrière : la vue monte au-dessus de l'engin au lieu d'entrer dans la benne.
  const poser=p=>{loin.set(e.x+Math.sin(y)*Math.cos(p)*D,montee+1.75+Math.sin(p)*D,e.z+Math.cos(y)*Math.cos(p)*D);retenir(cible,loin,.35);return loin.distanceTo(cible);};
  let haut=p0,mieux=-1;for(let p=p0;p<1.36;p+=.14){const d=poser(p),n=Math.min(d,4.3)+p*.01*(d<4.3?1:0);if(n>mieux){mieux=n;haut=p;}if(d>=4.3)break;}
  leve+=(haut-p0-leve)*(1-Math.exp(-dt*(haut-p0>leve?9:2.5)));poser(p0+leve);if(loin.distanceTo(cible)<3.2)poser(haut);camera.position.copy(loin);camera.up.set(0,1,0);camera.lookAt(cible.x,cible.y-(portrait?.9:.62),cible.z);camera.fov=(portrait?72:60)+Math.min(11,V*.42);
 }
 if(secousse>.0004&&!reglages.reduceMotion){const s=secousse;camera.position.y+=Math.sin(temps*71)*s*.5;camera.rotateZ(Math.sin(temps*53)*s*.35);camera.rotateX(Math.sin(temps*67)*s*.25);}secousse*=Math.exp(-dt*7);
 if(massif())camera.near=abrite()||vue==='fps'||poste!=='pilote'?.065:.3;                    // le relief va jusqu'à l'horizon : la profondeur garde sa précision
 const libre=window.__T01?.cam;if(libre){tmp.set(...libre.slice(0,3));engin.caisse.localToWorld(tmp);camera.position.copy(tmp);tmp.set(...libre.slice(3,6));engin.caisse.localToWorld(tmp);camera.lookAt(tmp);camera.fov=libre[6]||45;}
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
/** Ramène la caméra devant le premier mur ou la première butte entre elle et l'engin. */
function retenirCaisse(de,a){engin.caisse.updateWorldMatrix(true,false);engin.caisse.worldToLocal(camA.copy(de));engin.caisse.worldToLocal(camB.copy(a));if(boiteCaisse.containsPoint(camA))return;const L=camA.distanceTo(camB);if(L<.01)return;rayonCaisse.set(camA,camH.copy(camB).sub(camA).normalize());const h=rayonCaisse.intersectBox(boiteCaisse,camB);if(h&&camA.distanceTo(h)<L)a.lerpVectors(de,a,Math.max(.15,(camA.distanceTo(h)-.16)/L));}
function retenir(de,a,marge){const s=impactSol(de,a),w=impactVolume(de,a),L=de.distanceTo(a);let t=Math.min(s??1,w??1);if(t<1)t=Math.max(.18,t-marge/L);a.lerpVectors(de,a,t);a.y=Math.max(a.y,solTerrain(a.x,a.z)+.35);}

function ambiance(dt=1){
 const pos=poste==='pied'?{x:p.x,y:p.elevation,z:p.z}:e;lampe.target.position.set(Math.round(pos.x*2)/2,pos.y,Math.round(pos.z*2)/2);lampe.position.copy(lampe.target.position).addScaledVector(SOLEIL,46);lampe.target.updateMatrixWorld();
 const o=vallee?0:clamp((-22-e.z)/26,0,1);lampe.intensity=2.1*(1-.62*o)*(montagne?.25+.75*montagne.soleilEn(pos.x,pos.z):1);voute.intensity=vallee?.72:1.5+.9*o;engin.phares.intensity+=((abrite()?46:300+o*260)-engin.phares.intensity)*(1-Math.exp(-dt*3));
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
const etape=(v,t)=>{$('load-bar').style.width=Math.round(v*100)+'%';writeText($('load-text'),t);};
const ecran=(p,s=1)=>{tmp.copy(p).project(camera);return tmp.z>1?null:{x:(tmp.x+1)*innerWidth/2,y:(1-tmp.y)*innerHeight/2,s};};

function jouer(dt,c){
 temps+=dt;const i=lire(dt,c);
 const f=hud.consommerRegardTir();if(poste==='tireur'){geste.dx+=f.dx;geste.dy+=f.dy;}
 const tenu=orbite.step(dt);if(geste.dx||geste.dy||tenu||c.lookX||c.lookY)tournerRegard(c.lookX*dt+geste.dx*TOUCH_LOOK_YAW+tenu*TOUCH_LOOK_HOLD,c.lookY*dt+geste.dy*TOUCH_LOOK_PITCH);geste.dx=geste.dy=0;
 // le regard du pilote revient seul vers la route
 if(poste==='pilote'){regard.repos+=dt;if(regard.repos>1.1&&doigt===null&&!souris&&(Math.abs(e.u)>1||vue==='fps')){const k=Math.exp(-dt*2.6);regard.yaw*=k;regard.pitch*=k;}}
 const pilote=poste==='pilote';
 const choc=conduite.avancer(dt,pilote?(demandeDescente?{stop:true}:{volant:-i.lateral,gaz:i.gaz,frein:i.frein,main:i.main,...(abrite()?{vmax:6,serre:true}:{})}):{park:true});
 if(demandeDescente&&Math.abs(e.u)<.35&&Math.abs(e.w)<.25)accesVehicule();
 if(poste==='pied'){
  if(aPied)aPied.jouer(dt,c);
  else{
  if(c.crouchToggle)p.crouched=!p.crouched;
  if(approche&&Math.hypot(i.lateral,i.avance)>.20){approche=null;}
  if(approche){const wp=approche.path[0];if(wp){const dx=wp.x-p.x,dz=wp.z-p.z,dist=Math.hypot(dx,dz);if(dist<.20)approche.path.shift();else{p.yaw=Math.atan2(-dx,-dz);const ox=p.x,oz=p.z;pieton.avancer(dt,{z:.65});if(Math.hypot(p.x-ox,p.z-oz)<.001){approche=null;dire('Accès obstrué · essaie l’autre côté.',3);}}}else{const n=approche.poste;approche=null;accesVehicule(n);}}
  else pieton.avancer(dt,{x:i.lateral,z:i.avance,sprint:!!c.sprint,jump:saut||c.jumpPressed});saut=false;}
 }
 if(choc>1.2){const p=protection.choc(choc,implantee('gaby'));secousse=Math.max(secousse,Math.min(.10,choc*.012));sons.coup('choc',Math.min(.9,.15+choc*.07),.62,2600);if(choc>4)sons.coup('gravats',.3);vibrer(Math.min(80,choc*10));secouerManette(Math.min(1,choc*.12),160);if(p.absorbe>0){engin.choquer(p.absorbe*5);}if(p.degats>.01)chocHud=.7;fx.bouffee(e.x,e.y+.6,e.z,{n:4,taille:.9,couleur:0x7a6a58,vy:1.2,duree:.9,etale:1.6});}
 chocHud=Math.max(0,chocHud-dt);protection.avancer(dt,implantee('gaby'));
 const n=essai.bousculer(e);if(n){plots+=n;sons.coup('choc',.12,1.7,1800);}
 engin.poser(e);engin.racine.updateMatrixWorld(true);pointer(dt);engin.avancer(dt,aPied?.actif?aPied.camera:camera);
 tir=!abrite()&&poste==='tireur'&&i.feu;const coups=tourelle.avancer(dt,tir&&engin.mat>.85);
 for(const ev of tourelle.vider()){if(ev==='surchauffe'){dire('Canon en surchauffe. Laisse-le refroidir.',3);sons.coup('servo',.6,.6);}else if(ev==='froide')dire('Canon prêt.',1.6);}
 zoomVoulu=poste==='tireur'&&i.vise?1:zoomVoulu;if(poste==='tireur'&&lire.vise&&!i.vise)zoomVoulu=0;lire.vise=i.vise;
 if(poste==='transition')actualiserAcces(dt);
 if(poste==='pied'){if(!aPied)engin.animerAPied(temps,dt,p,vue==='fps',solRoulant);}else if(poste!=='transition')engin.animerPersonne(temps,dt,{poste,premiere:vue==='fps',azimut:tourelle.azimut});
 if(!aPied?.actif)placerCamera(dt);if(coups){engin.racine.updateMatrixWorld(true);tirer(coups);}
 // poussière soulevée par les roues motrices
 const vit=Math.abs(e.u),dose=(vit>3?vit*.10:0)+e.patine*9+e.glisse*7;poudre+=dose*dt*(matiere(e.x,e.z)==='concrete'?.25:1);
 while(poudre>1){poudre--;const s=Math.random()<.5?1:-1,fxx=Math.sin(e.yaw)*1.7,fz=Math.cos(e.yaw)*1.7;fx.bouffee(e.x+fxx+Math.cos(e.yaw)*s*.9,solTerrain(e.x+fxx,e.z+fz)+.12,e.z+fz-Math.sin(e.yaw)*s*.9,{n:1,taille:.55+e.glisse*.5,couleur:0x8a7664,vy:.7,duree:1.3,etale:.7});}
 essai.avancer(dt,temps);fx.avancer(dt,aPied?.actif?aPied.camera:camera);mer?.suivre(temps,camera.position.x,camera.position.z);sons.rouler(e,matiere(e.x,e.z),vue==='fps'&&pilote);
 if(massif()&&!dansCarte(poste==='pied'?p.x:e.x,poste==='pied'?p.z:e.z,MARGE+7)&&!ditFin)dire('Limite du massif · fais demi-tour.',2.4);
 if(ditFin&&temps>ditFin){ditFin=0;writeHidden($('t01-dit'),true);}
 if(aPied?.actif){hud.viser(null,null);return;}
 const s=e;hud.maj({kmh:conduite.kmh,rapport:s.rapport,kw:s.kw,charge:s.charge,caisse:protection.caisse,bouclier:protection.bouclier,gaby:engin.postes.gaby.voulu,cara:engin.postes.cara.voulu,poste,vue,esp:s.antipatinage,choc:chocHud,chaleur:tourelle.chaleur,canon:tourelle.etat,avance:tourelle.avance,zoom,
  vise:poste==='pied'&&!approche&&!demandeDescente?(hangarMode?posteVise(e,p)&&'pilote':posteVise(e,p)):null,accroupi:p.crouched,but:poste==='pilote'?(demandeDescente?'Arrêt…':abrite()?'Hangar AEGIS':vallee?lieuMassif(e.x,e.z)||'Exploration libre':'Slalom : '+plots+' plots'):poste==='tireur'?abattues+' cible'+(abattues>1?'s':'')+' abattue'+(abattues>1?'s':''):poste==='transition'?(transition?.entre?'Montée à bord…':'Descente…'):approche?'Montée à bord…':abrite()?'Hangar AEGIS':lieuMassif(p.x,p.z)||'Vallée AEGIS'});
 if(poste==='tireur'){engin.bouche(bouche,axe);const h=impact(bouche,axe,CANON.portee,essai.cibles);hud.viser(ecran(h),verrou?ecran(verrou,clamp(26/camera.position.distanceTo(verrou)*zoom,.7,2.2)):null);}else hud.viser(null,null);
}
let poudre=0;
let renderInterrupted=false;
function interruptT01(error){
 if(renderInterrupted||quitte)return;renderInterrupted=true;enJeu=false;enPause=true;
 relacher();sons.taire();audio?.suspend?.();hud?.visible(false);console.error(error);
 showMissionInterruption({mission:'t01',characterId:hero,error,checkpoint:false,description:'L’essai du T-01 a été interrompu par le rendu. Aucun résultat n’est enregistré.',onReload:()=>location.reload(),onHome:()=>location.assign(planqueURL()),homeLabel:'Retour à la planque'});
}
async function boot(){
 if(hote)return bootHote();
 document.documentElement.dataset.universe=bleu?'blue':'pink';$('load-secours').href=planqueURL();if(!vallee)$('load').style.backgroundImage='linear-gradient(#0e0b1433 40%,#0e0b14f0),url(./assets/aegis-rd/t01-essai.webp?v=1)';
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,true),preferWebGL:true};
 const mobile=!!(profile.phone||profile.tablet),compact=mobile||['low','performance'].includes(profile.artQuality)||profile.economy===true;
 const fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=fluide.renderer;const canvas=fluide.canvas||$('world');canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();interruptT01(Error('Contexte WebGL perdu'));});renderer.onDeviceLost=()=>interruptT01(Error('Périphérique graphique perdu'));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.065,5200);camera.rotation.order='YXZ';scene.add(camera);scene.background=new T.Color(vallee?0x2b2438:0x2a2036);scene.fog=new T.FogExp2(vallee?0x57455f:0x4a3247,vallee?.0009:.00106);addEventListener('resize',resize);resize();
 lampe.castShadow=true;lampe.shadow.mapSize.setScalar(compact?1024:2048);Object.assign(lampe.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:90});lampe.shadow.bias=-.0004;lampe.shadow.normalBias=.03;scene.add(lampe,lampe.target,voute);
 const racine=new T.Group();racine.name=vallee?'Vallée AEGIS / relief Blender':'Simulateur / relief Blender';scene.add(racine);
 if(!hangarMode){rendu=createM18Rendu(T,racine,{compact,dossier:vallee?'vallee':'m19-ile',renderer,niveaux:compact,geometryFiles:vallee?{vallee:'vallee-coeur.bin.gz?v=1'}:null});rendu.reste.setRGB(vallee?.44:.46,.40,.50);}
 etape(.08,vallee?'La vallée et ses flancs…':'Relief du simulateur…');
 let route,materiel;
 if(hangarMode){
  hangarWorld=await makeHangarWorld(T,scene,'t01',lock,{low:compact});{const vue=hangarWorld.prepareOutside().then(ok=>{if(ok)lock.autoriser();});if(hangarTrip.direction==='in')await vue;}route=await lireGLB(T01_ROUTE);
 }else if(vallee){
  const [,,,relief,v,m]=await Promise.all([rendu.zone('vallee').then(()=>etape(.34,'Terrain naturel et refuge…')),rendu.zone('antre'),chargerMontagne().then(()=>import('./montagne-decor.js?v=2')).then(async m=>{montagne=await m.creerDecorMontagne(T,scene,{renderer,compact,rendu});montagne.matifier=m.matifier;}),lireGLB(RELIEF).then(r=>compressValleyMaps(T,r,renderer,'relief')),lireGLB(T01_ROUTE),lireGLB(T01_ESSAI)]);
  relief.name='Vallée libre — terrain Blender';montagne.matifier(relief);relief.traverse(o=>{if(o.isMesh){o.castShadow=!/Sol naturel/i.test(o.name);o.receiveShadow=true;}});
  scene.add(relief);route=v;materiel=m;
 }else{
  const {creerMer}=await import('./ile-mer.js');const [,,,,v,m]=await Promise.all([rendu.zone('ile').then(()=>etape(.34,'Côte et ciel…')),rendu.zone('cote'),rendu.poserCiel(scene,{fichier:'ciel',intensite:1}),creerMer(T,scene,{compact}).then(m=>mer=m),lireGLB(T01_ROUTE),lireGLB(T01_ESSAI)]);route=v;materiel=m;
 }
 if(!hangarMode){const z=rendu.zones.get(vallee?'vallee':'cote');scene.environment=z.env;scene.environmentIntensity=z.KE;if(vallee)await makeExteriorGate(scene,lock,{T,renderer});}else{renderer.shadowMap.enabled=false;lampe.castShadow=false;}fx=creerEffets(T,scene,{compact});
 etape(.62,'AEGIS T-01…');engin=monterVehicule(T,scene,route,{hero});essai=hangarMode?{cibles:[],bousculer:()=>0,remettre(){},avancer(){}}:poserEssai(T,scene,materiel,{cibles:CIBLES,plots:PLOTS,sol:solTerrain});
 etape(.72,bleu?'LYLU monte à bord…':'GHJU monte à bord…');
 civil=await createT01Person(scene,{hero,stage:selectedOutfit,mobile});engin.embarquer(civil);
 hud=monterHudT01({hero,action});hud.visible(false);
 pause=createPauseMenu({title:vallee?'AEGIS T-01 — vallée':'AEGIS T-01 — essai',canOpen:()=>enJeu&&!quitte,view:{getView:()=>vue,onSelect:changerVue,canChange:()=>true},
  onPause(){enPause=true;relacher();sons.taire();setTimeout(()=>enPause&&audio?.suspend?.(),120);},onResume(){enPause=false;audio?.resume?.().catch(()=>{});},onHome:()=>void quitter(),onVR:()=>{throw Error('Le simulateur du T-01 n’est pas encore disponible au casque.');}});
 {const b=document.querySelector('dialog.fracture-pause [data-pause-action="home"]');if(b){b.textContent=hangarTrip?(hangarMode?'Revenir à la planque (à pied)':'Rentrer par la porte du hangar'):'Retour à la planque';const d=document.createElement('button');d.type='button';d.dataset.pauseAction='depart';d.textContent='Remettre l’engin au départ';d.addEventListener('click',()=>{pause.hide();recommencer();});b.before(d);}}
 ecouter(canvas);recommencer();
 if(hangarTrip?.motion){const m=hangarTrip.motion;conduite.poser(m.x,m.z,m.yaw);Object.assign(e,{u:m.u,w:m.w,r:m.r,charge:m.charge,antipatinage:m.antipatinage});capCamera=e.yaw;poste='pilote';}
 else if(hangarMode){const start=hangarTrip.player||{x:11.25,z:53.4,y:0,yaw:Math.PI/2};engin.finDescente();pieton.poser({x:start.x,z:start.z,y:solRoulant(start.x,start.z)},start.yaw);poste='pied';}
 engin.poser(e);montee=e.y;lock?.step(0,e); 
 etape(.86,'Préparation de l’image…');ambiance();engin.racine.updateMatrixWorld(true);if(poste==='pied')engin.animerAPied(0,.016,p,vue==='fps',solRoulant);else engin.animerPersonne(0,.5,{poste,premiere:false});
 // Tout ce qui apparaîtra ensuite (dômes, bouclier, tirs) est compilé avant le départ.
 const caches=[];function prechauffeEngin(o){if(o===engin.personne?.root)return; if(!o.visible){caches.push(o);o.visible=true;}for(const child of o.children)prechauffeEngin(child);}prechauffeEngin(engin.racine);placerCamera(.016);if(!hangarMode&&!compact)await rendu.prechauffer({renderer,scene,camera});renderer.render(scene,camera);for(const o of caches)o.visible=false;
 const pad=createPinkWarsInput(),aide=document.createElement('div');aide.id='t01-aide';aide.innerHTML='<kbd>Z Q S D</kbd> conduire · <kbd>Espace</kbd> frein à main · <kbd>F</kbd> monter / descendre<br><kbd>1 / 2</kbd> avant / arrière · <kbd>V</kbd> vue · <kbd>G</kbd> Gaby · <kbd>C</kbd> Cara<br><kbd>T</kbd> antipatinage · <kbd>Échap</kbd> pause';document.body.append(aide);
 const frame=now=>{if(renderInterrupted)return;requestAnimationFrame(frame);try{
  const dt=Math.min(.25,fluide.tick(now)||1/60),c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});if(c.pause)basculerPause();if(document.hidden||enPause||quitte)return;
  const before={...e};if(lock){lock.step(dt,e,poste==='pied'?p:null);if(hangarReady()){void quitter();return;}}
  if(c.interact)action('poste');if(c.companion)action(sienne);if(c.next)action('vue');if(c.crouchToggle&&poste==='pilote')action('esp');
  jouer(dt,c);crossing(before);ambiance(dt);if(!hangarMode){rendu.zones.get(vallee?'vallee':'ile').group.visible=true;if(vallee)rendu.zones.get('antre').group.visible=(poste==='pied'?p.z:e.z)<32;montagne?.suivre(camera,dt);if(compact)rendu.eloigner(camera.position,{pres:14,loin:vallee?50:46});}renderer.render(scene,camera);
 }catch(x){interruptT01(x);}};
 enJeu=true;hud.visible(true);if(!hangarMode&&params.get('poste')==='tireur')posteActif('tireur');pause.setVisible(true);document.body.classList.add('en-jeu');requestAnimationFrame(frame);etape(1,'');requestAnimationFrame(()=>requestAnimationFrame(()=>{$('load').hidden=true;hangarReveal?.();if(hangarMode&&!hangarTrip.motion)accesVehicule('pilote');}));setTimeout(()=>{aide.hidden=true;},26000);
 if(params.has('debug'))window.__T01={hangar:()=>({trip:!!hangarTrip,local:!!hangarMode,near:hangarReady(),lock:lock?.snapshot(),return:planqueURL()}),tenue:()=>engin.personne?.outfit?.(),terrain:vallee?'vallee':'ile',conduite,tourelle,protection,engin,essai,scene,regard,visee,action,hud,get camera(){return camera;},get renderer(){return renderer;},poser(x,zz,y=0){if(poste==='pied'||transition)return;conduite.poser(x,zz,y);capCamera=y;montee=e.y;},etat:()=>({terrain:vallee?'vallee':'ile',poste,vue,x:e.x,z:e.z,yaw:e.yaw,kmh:conduite.kmh,abattues,plots,tirsTotal,enPause,pied:{...p},embarquement:{vise:poste==='pied'?posteVise(e,p):null,approche:approche?.poste||null,transition:transition?{entre:transition.entre,poste:transition.poste,t:transition.t}:null},acteur:engin.personne?{tenue:engin.personne.outfit?.(),parent:engin.personne.root.parent===engin.caisse?'caisse':'scene',position:engin.personne.root.getWorldPosition(v3()).toArray(),visible:engin.personne.root.visible}:null,devers:e.devers,pente:e.pente,roueY:[...e.roueY],gaby:implantee('gaby'),cara:implantee('cara'),verrou:!!verrou,info:{appels:renderer.info.render.calls,triangles:renderer.info.render.triangles}})};
}
/** Dans le monde du refuge : décor, moteur et boucle appartiennent à l'hôte ; ici l'engin, la personne à bord, le tableau de bord et la pause. */
async function bootHote(){
 const pied=hote.pied;let siege=false;
 renderer=hote.renderer;profile=hote.profile;const compact=hote.compact;
 camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.065,6000);hote.altitude(()=>poste==='pied'?p.elevation:e.y);camera.rotation.order='YXZ';addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
 const [route,materiel]=await Promise.all([lireGLB(T01_ROUTE),lireGLB(T01_ESSAI)]);await hote.souffle();
 fx=creerEffets(T,scene,{compact});engin=monterVehicule(T,scene,route,{hero});await hote.souffle();essai=poserEssai(T,scene,materiel,{cibles:CIBLES,plots:PLOTS,sol:solTerrain});await hote.souffle();
 const habiller=async tenue=>{const n=t01Outfit(tenue);if(civil&&n===selectedOutfit)return;const c=await createT01Person(scene,{hero,stage:n,mobile:hote.mobile}),ancien=civil;selectedOutfit=n;civil=c;engin.embarquer(c);if(ancien){ancien.root.removeFromParent();ancien.dispose?.();}};
 await habiller(params.get('suit'));
 hud=monterHudT01({hero,action});hud.visible(false);
 pause=createPauseMenu({title:'AEGIS T-01 — vallée',canOpen:()=>enJeu&&!quitte,view:{getView:()=>vue,onSelect:n=>{pied.choisirVue(n);return changerVue(n);},canChange:()=>true},
  onPause(){enPause=true;relacher();sons.taire();pied.suspendre(true);},onResume(){enPause=false;audio?.resume?.().catch(()=>{});pied.suspendre(false);},onHome:()=>{enPause=false;pied.suspendre(false);void quitter();},onVR:()=>{throw Error('Le T-01 n’est pas encore disponible au casque.');}});
 {const b=pause.dialog.querySelector('[data-pause-action="home"]');b.textContent='Revenir au refuge';}
 pause.setVisible(false);hote.adopterInterface(hud.racine,pause);ecouter(hote.canvas);recommencer();
 const LIEU=()=>abrite()?'HANGAR AEGIS':(lieuMassif(p.x,p.z)||'VALLÉE AEGIS').toUpperCase();
 /** Marche assistée jusqu'à la portière ou au plateau ; le stick la reprend aussitôt. */
 function guide(dt,s){
  if(!approche)return null;if(Math.hypot(s.x,s.z)>.2){approche=null;return null;}
  const wp=approche.path[0],pose=()=>({x:p.x,z:p.z,y:p.elevation,yaw:p.yaw});
  if(!wp){const n=approche.poste;approche=null;accesVehicule(n);return pose();}
  const dx=wp.x-p.x,dz=wp.z-p.z;if(Math.hypot(dx,dz)<.2){approche.path.shift();return pose();}
  p.yaw=Math.atan2(-dx,-dz);p.grounded=true;const ox=p.x,oz=p.z;pieton.avancer(dt,{z:1});if(Math.hypot(p.x-ox,p.z-oz)<.001){approche=null;dire('Accès obstrué · essaie l’autre côté.',3);}return pose();
 }
 aPied={get actif(){return pied.actif;},camera:pied.camera,
  /** Gaby ou Cara quitte son logement et accompagne ; elle le reprend quand on remonte à bord. */
  descendre(){siege=!!engin.postes[sienne].voulu;if(siege)engin.implanter(sienne,false);relacherTactile();pied.descendre({x:p.x,z:p.z,y:p.elevation},p.yaw);},
  monter(){if(!pied.actif)return;vue=pied.vue;pied.monter();if(siege)engin.implanter(sienne,true);siege=false;relacherTactile();},
  jouer(dt,c){
   if(!pied.actif)this.descendre();
   const v=approche?null:posteVise(e,p),veut=pied.image(dt,c,{contexte:v==='tireur'?'Poste de tir':v?'Prendre le volant':'',lieuNom:LIEU(),guide});
   if(poste!=='pied'||approche)return;const s=pied.etat();Object.assign(p,{x:s.x,z:s.z,elevation:s.y,yaw:s.yaw,vx:s.vx,vz:s.vz,speed:Math.hypot(s.vx,s.vz),grounded:s.grounded,crouched:s.crouched});
   if(veut&&!pied.game.player.mantle)accesVehicule();
  }};
 const pad=createPinkWarsInput();conduite.poser(DEPART.x,DEPART.z,DEPART.yaw);engin.finDescente();poste='pied';engin.poser(e);
 const caches=[],materiaux=[];scene.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())if(m.isMeshStandardMaterial&&!materiaux.includes(m))materiaux.push(m);});
 return {
  genre:'t01',camera:()=>pied.actif?pied.camera:camera,materiaux:()=>materiaux,habiller,
  /** Images de préparation : tout ce qui apparaîtra (dômes, bouclier, tirs) est compilé pendant que le refuge continue de tourner. */
  montrerTout(oui){const L=caches;if(oui){const f=o=>{if(o===civil?.root)return;if(!o.visible){L.push(o);o.visible=true;}for(const q of o.children)f(q);};f(engin.racine);}else{for(const o of L)o.visible=false;L.length=0;}},
  entrer({joueur,spheres,equipement,poste:ordre='pilote'}){
   keys.clear();transition=null;approche=null;demandeDescente=false;quitte=false;enPause=false;conduite.poser(DEPART.x,DEPART.z,DEPART.yaw);tourelle.remettre();protection.reparer();essai.remettre();fx.vider();zoomVoulu=0;zoom=1;tir=false;capCamera=e.yaw;montee=0;vue=readPreferredView();
   for(const id of ['gaby','cara']){engin.implanter(id,!!spheres?.[id]);engin.postes[id].k=spheres?.[id]?1:0;}
   engin.poser(e);engin.finDescente();pieton.poser({x:joueur.x,z:joueur.z,y:solRoulant(joueur.x,joueur.z)},joueur.yaw);poste='pied';Object.assign(regard,{yaw:0,pitch:0,repos:9});
   enJeu=true;hud.visible(true);pause.setVisible(true);son();
   pied.lier({kind:'t01',terrain:rawTerrain,libre:(x,z)=>pietonLibre(e,x,z,terrainPied),engin:()=>e,abrite:()=>hote.abrite(p),personne:()=>civil,escorte:()=>true,pause:()=>action('pause')});pied.partir(equipement);aPied.descendre();if(ordre!=='pied')accesVehicule(ordre);
  },
  sortir(){if(pause.isOpen)pause.hide();aPied.monter();enJeu=false;enPause=false;relacher();sons.taire();hud.visible(false);pause.setVisible(false);writeHidden($('t01-dit'),true);return {spheres:{gaby:!!engin.postes.gaby.voulu,cara:!!engin.postes.cara.voulu},joueur:{x:p.x,z:p.z,yaw:p.yaw},aPied:poste==='pied'};},
  image(dt){
   const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});if(c.pause)basculerPause();if(document.hidden||enPause||quitte)return false;
   hote.porte.step(dt,e,poste==='pied'?p:null);if(hangarReady()){void quitter();return false;}
   if(!pied.actif){if(c.interact)action('poste');if(c.companion)action(sienne);if(c.next)action('vue');if(c.crouchToggle&&poste==='pilote')action('esp');}
   jouer(dt,c);engin.phares.intensity+=((abrite()?46:300)-engin.phares.intensity)*(1-Math.exp(-dt*3));return true;
  },
  sujet:()=>poste==='pied'?{x:p.x,y:p.elevation,z:p.z}:{x:e.x,y:e.y,z:e.z},etat:()=>({poste,vue,x:e.x,z:e.z,y:e.y,yaw:e.yaw,kmh:conduite.kmh,pied:{x:p.x,z:p.z},transition:!!transition,enPause}),conduite,action,
 };
}
function ecouter(canvas){
 const actif=()=>!hote||enJeu;
 const libre=ev=>!aPied?.actif&&enJeu&&!enPause&&!quitte&&!ev.target?.closest?.('button,a,input,dialog,.t01-stick');
 addEventListener('keydown',ev=>{if(!actif())return;if(enJeu&&!enPause&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(ev.code))ev.preventDefault();son();if(ev.metaKey||ev.ctrlKey)return;keys.add(ev.code);if(ev.repeat||!enJeu||enPause||aPied?.actif)return;
  const k={KeyV:'vue',KeyG:'gaby',KeyC:'cara',KeyT:'esp',KeyE:'poste',KeyF:'poste',Digit1:'avant',Digit2:'arriere',Space:poste==='pied'?'jump':null,KeyX:'crouch'}[ev.code];if(k)action(k);},true);
 addEventListener('keyup',ev=>keys.delete(ev.code));addEventListener('blur',relacher);addEventListener('pointerdown',()=>{if(actif())son();},{capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){relacher();if(enJeu&&!enPause&&!quitte)pause.show();}});
 document.addEventListener('pointerdown',ev=>{if(!libre(ev))return;
  if(ev.pointerType==='mouse'){keys.add('Mouse'+ev.button);souris={x:ev.clientX,y:ev.clientY};try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}return;}
  if(doigt===null&&ev.clientX>innerWidth*.36){doigt=ev.pointerId;orbite.start(doigt,ev.clientX,ev.clientY,innerWidth);}});
 document.addEventListener('pointermove',ev=>{if(ev.pointerId===doigt){const d=orbite.move(doigt,ev.clientX,ev.clientY);geste.dx+=d.fineX;geste.dy+=d.deltaY;return;}
  if(ev.pointerType==='mouse'&&enJeu&&!enPause){if(document.pointerLockElement===canvas)tournerRegard(ev.movementX*.0026,ev.movementY*.0024);else if(souris){tournerRegard((ev.clientX-souris.x)*.0026,(ev.clientY-souris.y)*.0024);souris.x=ev.clientX;souris.y=ev.clientY;}}});
 for(const n of ['pointerup','pointercancel'])document.addEventListener(n,ev=>{if(ev.pointerId===doigt){orbite.end(doigt);doigt=null;}if(ev.pointerType==='mouse'){keys.delete('Mouse'+ev.button);souris=null;}});
 canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
}
if(hote)return boot();
return boot().catch(interruptT01);
}
if(document.getElementById('load-secours'))void monterJeuT01();
