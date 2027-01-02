import {showMissionInterruption,showMissionResult,mountMissionDebriefAppearance} from './mission-outcome.js';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(16,'ordre-contre-attaque');
import {missionReturnURL} from './refuge-mission-cycle.js';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
// Interlude III « Ordre contre-attaque » : ORDRE remonte la vallée jusqu'à la planque. Au sommet, le joueur sert l'ADMT pendant que
// les défenseurs et ZOZ-0 tiennent les remparts ; pendant la surchauffe, il se met à couvert. Moteur, HUD, commandes, pause et armes communs.
import {meleeCameraYaw} from './melee-camera.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js?v=montagne-2';
import {helmetRemoved} from './helmet-state.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {dressRebuiltFPSArms} from './fps-outfit-arms.js';
import {ArenaGame,segmentBox,traceEnemyHit} from './game-logic.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=human-1';
const suitLock=createSuit6TargetLock(T,{traceEnemyHit}),assaultLockBodies=new WeakMap();
function assaultLockRoster(assaut){
 return assaut.ennemis.map(e=>{
  let body=assaultLockBodies.get(e);
  if(!body){body={id:'i3:'+e.id,get x(){return e.x;},get z(){return e.z;},get elevation(){return e.y;},
   get hp(){return e.pv;},get radius(){return e.T.rayon;},get aimHeight(){return e.T.haut*.6;},
   suit6Exists:()=>assaut.ennemis.includes(e)&&e.pv>0,
   suit6Trace:(a,b)=>{const h=assaut.toucher(a,b,1.001);return h?.ennemi===e?h:null;}};
   assaultLockBodies.set(e,body);}
  return body;
 });
}
import {createLightBudget} from './light-budget.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {createEnemyDestructionFX} from './enemy-destruction-fx.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createEnemyFactory} from './enemies.js';
import {characterForId} from './characters.js';
import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion} from './campaign-hero-motion.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js';
import {createFireBuffer} from './fire-input.js';
import {createSurfaceSteps} from './surface-steps.js';
import {playEnemyEvent,playLaserShot,playLaserImpact,loadCombatSamples,loadRealLaserSample} from './laser-sound.js';
import {isEnemyLaserHit} from './projectile-contact.js';
import {normalizeMissionQuality} from './mission-quality.js';
import {arrowGuidance} from './objective-arrow.js';
import {mountMissionSms} from './mission-sms.js';
import {SOLIDES_COEUR,volumeMassif,degagerSommet} from './i3-terrain.js';
import {preparerNuit,creerLumiere,ETAPES} from './i3-lumiere.js';
import {chargerMontagne,massif} from './montagne-terrain.js?v=2';
import {creerDecorMontagne,matifier} from './montagne-decor.js?v=2';
import {rendreCopies} from './copies-gpu.js';
import {readBlenderAsset} from './goeland.js?v=1';
import {chargerEntree} from './hangar-drive-world.js?v=grand-hall-1';
import {ADMT,creerADMT,borneVisee} from './i3-admt.js';
import {VAGUES,creerAssaut,lireI3,noterI3} from './i3-assaut.js';
import {Y0,PIVOT,DEPART,AFFUT,BUT_ABRI,volumes,creerTraversee,impactSol,exposition,degatsObus,presAffut,dansAbri} from './i3-plan.js';
import {creerEffets,creerSons} from './i3-fx.js';
import {creerActeurs} from './i3-acteurs.js';
import {contreAttaqueFil,contreAttaqueLiens} from './i3-recit.js';
import * as VOIX from './i3-voix.js';
import {creerScenes,volumesBas,marcheBas,ARRIVEE_BAS,TABLE_GARDE} from './i3-scenes.js';
import {hauteurAssaut} from './i3-terrain.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',bleu=hero==='lylu',quality=normalizeMissionQuality(params.get('quality'))||'auto';
const settings=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}})(),sens=Number(settings.sensitivity)||1;
const scene=new T.Scene(),keys=new Set(),SOLEIL=new T.Vector3(-.43,.20,.88).normalize(),accent=bleu?0x80baff:0xef91b4,REPIT=16;
let montagne=null,allege=0,lumiere=null;
let renderer,camera,game,rendu,sons,fx,armes,armor,hud,touch,pause,companion,acteurs,ruines,weapon,bras,rig=null,view=readPreferredView();
const admt=creerADMT(),fire=createFireBuffer(),cover=createPlayerCover(),pad=createPinkWarsInput(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let assaut,etat='arrivee',yaw=0,pitch=0,zoom=0,zoomFondu=1,auPoste=false,recul=0,secousse=0,rouge=0,touche=0,attente=0,running=false,paused=false,fini=false,audio=null,pas=null,sousTitre=0,alerte=0,temps=0,visuel=0,visee=0,tir=0,sirene=0,viseAvant=false,tactileAvant=false,conseil=0;
const footfalls=createFootfallCadence();
let held=false,aimHeld=false,jumpEdge=false,crouch=false,melee=false,charge=false,touchSprint=false,colliders=[],cameraColliders=[];
const file=[]; // répliques à dire, l'une après l'autre
let scenes=null,bas=false,rendusFin=0,tuesRendus=0,geste=null,suiteFile=null,traversee=null;

function son(){
 if(settings.sound===false)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!audio){audio=new A();pas=createSurfaceSteps(audio);void pas.load();void loadCombatSamples(audio);void loadRealLaserSample(audio);void sons.preparer();}if(audio.state==='suspended')void audio.resume().catch(()=>{});}catch{}
}
const lacher=()=>{suitLock.clear();keys.clear();fire.reset();pad.reset();touch?.reset();held=aimHeld=jumpEdge=crouch=melee=charge=touchSprint=false;viseAvant=tactileAvant=false;};
function dire(texte,duree=4.6,qui='Mara Voss'){writeText($('sous-titre'),texte?(qui?qui+' — ':'')+texte:'');writeHidden($('sous-titre'),!texte);sousTitre=texte?temps+duree:0;}
const parler=(texte,duree,qui)=>{if(!file.length||file.length<3&&!file.scene)file.push([texte,duree,qui]);};
/** Joue une suite de répliques, dans l'ordre et sans coupure ; elle remplace ce qui attendait. Rend sa durée. */
function jouer(L,apres=null){file.length=0;file.scene=true;for(const [qui,t,d,signe] of L)file.push([t,d,qui,signe]);suiteFile=apres;sousTitre=Math.min(sousTitre,temps+.35);return L.reduce((n,l)=>n+l[2],0);}
function alerter(texte,duree=1.6,feu=false){writeText($('alerte'),texte);$('alerte').classList.toggle('feu',feu);writeHidden($('alerte'),false);alerte=temps+duree;}
const vibrer=ms=>{try{navigator.vibrate?.(ms);for(const p of navigator.getGamepads?.()||[])p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:Array.isArray(ms)?ms.reduce((a,b)=>a+b,0):ms,strongMagnitude:1,weakMagnitude:.6})?.catch?.(()=>{});}catch{}};

// ---- matières des personnages et de l'arme
const metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false}),rose=glow(bleu?0x65b9ff:0xff7bab);
const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),armor:metal(bleu?0x356fa6:0xb64472),armorLight:metal(bleu?0xb6d9e8:0xdec3cf),steel:metal(0x39464d),rose,pale:glow(0xe4f0ff),violet:glow(0x7d89ef),monster:metal(0x41494f),monsterFace:metal(0x12161a)};
const gloves={astraHero:hero,fabric:metal(0x222736,.86,.05),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};

// ---- ADMT : affût fixe, tourelle qui suit le regard. Les pièces cuites ont leur origine au repère de la zone : on compense le pivot.
const tourelle={yaw:Math.PI,pitch:-.18,braises:[]},qa=new T.Quaternion(),qe=new T.Quaternion(),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),pivot=new T.Vector3(PIVOT.x,PIVOT.y,PIVOT.z),tmp=new T.Vector3(),avant=new T.Vector3();
function poserTourelle(dt){
 const P=rendu.zones.get('sommet').pieces,k=auPoste?1:1-Math.exp(-dt*3);if(auPoste){tourelle.yaw=yaw;tourelle.pitch=pitch;}else{tourelle.pitch+=((admt.etat==='surchauffe'?-.34:-.16)-tourelle.pitch)*k;}
 recul*=Math.exp(-dt*16);qa.setFromAxisAngle(Y,tourelle.yaw-Math.PI);qe.copy(qa).multiply(new T.Quaternion().setFromAxisAngle(X,-tourelle.pitch));avant.set(0,0,1).applyQuaternion(qe);
 const a=P.get('admt-az'),e=P.get('admt-el');if(a){a.quaternion.copy(qa);a.position.copy(pivot).sub(tmp.copy(pivot).applyQuaternion(qa));}
 if(e){e.quaternion.copy(qe);e.position.copy(pivot).sub(tmp.copy(pivot).applyQuaternion(qe)).addScaledVector(avant,-recul*.07);}
 // tubes qui rougissent avec la chauffe
 if(!tourelle.braises.length){const g=new T.CylinderGeometry(.041,.041,1.05,18,1,true).rotateX(Math.PI/2);for(const s of[-1,1]){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xff4a18,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));m.userData.cote=s;m.name='ADMT / tube chaud';scene.add(m);tourelle.braises.push(m);}}
 const c=clamp((admt.chaleur-.34)/.66,0,1);for(const m of tourelle.braises){m.position.set(m.userData.cote*.135,0,1.52).applyQuaternion(qe).add(pivot).addScaledVector(avant,-recul*.07);m.quaternion.copy(qe);m.material.opacity=c*c*.95;m.visible=c>.01;}
}
const bouche=(cote,out)=>out.set(cote*.135,0,2.2).applyQuaternion(qe).add(pivot);
function prendre(){
 if(auPoste||!presAffut(game.player))return;auPoste=true;zoom=0;const b=borneVisee(yaw,pitch);yaw=b.yaw;pitch=Math.min(b.pitch,-.12);lacher();Object.assign(game.player,{x:AFFUT.x,z:AFFUT.z,crouched:false});document.body.classList.add('a-l-arme');sons.coup('levier',.5);vibrer(60);
 if(etat==='arrivee'&&!scenes.descendre)attente=Math.min(attente,3);
}
function quitterPoste(){if(!auPoste)return;auPoste=false;zoom=0;pitch=clamp(pitch,-.4,.2);lacher();document.body.classList.remove('a-l-arme');Object.assign(game.player,{x:AFFUT.x,z:AFFUT.z-.3});sons.boucle('tourne',0);}
const SOLIDES=SOLIDES_COEUR.filter(o=>o.height>.4);
/** premier obstacle visible (roche, tronc, relief) sur le segment */
function obstacle(a,b){let t=impactSol(a,b);const v=volumeMassif(a,b);if(v!==null&&(t===null||v<t))t=v;for(const o of SOLIDES){const h=segmentBox(a,b,o);if(h!==null&&(t===null||h<t))t=h;}return t;}
const oa=new T.Vector3(),ob=new T.Vector3(),fin=new T.Vector3();
function tirer(n){
 for(let i=0;i<n;i++){
  tir++;recul=1;const cote=tir%2?1:-1,d=(zoom?.0022:.0045)*(1+admt.chaleur*1.6);
  oa.copy(camera.position);ob.set((Math.random()-.5)*2*d,(Math.random()-.5)*2*d,-1).applyQuaternion(camera.quaternion).normalize();ob.multiplyScalar(ADMT.portee).add(oa);
  const m=obstacle(oa,ob),h=assaut.toucher(oa,ob,m??1),t=h?.t??m??1;fin.copy(oa).lerp(ob,t);bouche(cote,tmp);
  fx.trait(tmp,fin,{couleur:0xffb45c,vitesse:ADMT.vitesse,longueur:5,epaisseur:.045});fx.flash(tmp.x,tmp.y,tmp.z,.42+Math.random()*.2);fx.douille(pivot,qe,cote);
  if(h){assaut.blesser(h.ennemi,ADMT.degats*(h.zone==='tete'?1.8:1),'tourelle',{x:fin.x,y:fin.y,z:fin.z});fx.bouffee(fin.x,fin.y,fin.z,{n:1,taille:.3,feu:3,couleur:0x5b5350,duree:.5});}
  else if(m!==null)fx.bouffee(fin.x,fin.y,fin.z,{n:2,taille:.55,couleur:0x7d6c58,vy:2.2,feu:1,duree:.8});
  if(h||m!==null)assaut.eclat(fin.x,fin.y,fin.z,ADMT.eclat,6,'tourelle');
  sons.tirADMT(tir);secousse=Math.max(secousse,.010);
 }
 if(n&&tir%3===0)vibrer(18);
}
function servir(dt,feu){
 const n=admt.avancer(dt,feu&&auPoste);if(n)tirer(n);
 for(const e of admt.vider()){
  if(e.type==='chaude')alerter('CANONS BRÛLANTS',1.1,true);
  if(e.type==='surchauffe'){alerter('SURCHAUFFE · À COUVERT',2.6,true);vibrer([120,60,120]);sons.coup('vapeur',.6,1.3,0,3);if(conseil<2){conseil++;parler('L’ADMT est bloquée ! Lâche-la et mets-toi à couvert, on te couvre d’en bas.',4.5,assaut.roche.absent?'Bastien':'Sergente Roche');}}
  if(e.type==='froide'){alerter('ADMT PRÊTE',1.6);sons.coup('levier',.6,1.1);vibrer(70);}
  if(e.type==='vide'||e.type==='recharge'){alerter('CHANGEMENT DE BANDE',1.6);sons.coup('culasse',.6,.8);}
  if(e.type==='chargee'){alerter('BANDE STAHLNEST ENGAGÉE',1.2);sons.coup('culasse',.7);}
 }
 if(admt.etat==='surchauffe'&&Math.random()<dt*14){bouche(Math.random()<.5?-1:1,tmp).addScaledVector(avant,-Math.random()*1.1);fx.bouffee(tmp.x,tmp.y,tmp.z,{n:1,taille:.22,couleur:0x9a9598,vy:.9,duree:1.6,etale:.12});}
}

// ---- image
const lampe=new T.DirectionalLight(0xffb48c,2.1),voute=new T.HemisphereLight(0xb9a6d8,0x4a3a34,.55),HAUT=new T.Vector3(0,1,0);let cadreOmbre=0;
function ambiance(p){
 // au poste, l'ombre portée suit les assaillants ; à pied, elle suit le héros
 const large=auPoste?34:11;if(cadreOmbre!==large){cadreOmbre=large;Object.assign(lampe.shadow.camera,{left:-large,right:large,top:large,bottom:-large});lampe.shadow.camera.updateProjectionMatrix();}
 if(auPoste)lampe.target.position.set(1,1,24);else lampe.target.position.set(Math.round(p.x*2)/2,p.elevation||0,Math.round(p.z*2)/2);
 lampe.position.copy(lampe.target.position).addScaledVector(lumiere.vise(SOLEIL,lampe.target.position),60);lampe.target.updateMatrixWorld();
 const g=rendu.zones.get('sommet').force;if(g)g.value=.55+.55*(Math.sin(temps*5.2)>0);
}
function choisirVue(v){if(v==='third'&&!rig)return false;view=v;savePreferredView(v);return true;}
function tenue(){const n=game?.suitStats?.level??1;if(n===visuel)return;visuel=n;rig?.model.setLevel(n);weapon.userData.setLevel?.(n);bras?.setStage(n);}
function placerCamera(dt,vise){
 const p=game.player,modele=rig?.model,tiers=view==='third'&&!!modele&&!auPoste,oeil=p.elevation+(bleu?1.71:1.61)-.53*visualStance(camera,p,game.time,{obstacles:game.obstacles,standing:bleu?1.71:1.61,drop:.53,tracked:auPoste}),portrait=camera.aspect<1;
 zoomFondu+=((auPoste?ADMT.zooms[zoom]:1)-zoomFondu)*(1-Math.exp(-dt*12));
 if(!tiers)resetShoulderBoom(camera);
 if(auPoste){ // œil derrière la fente du bouclier ; dans la lunette, il avance à son axe
  const l=clamp(zoomFondu-1,0,1);camera.rotation.set(pitch,yaw,0,'YXZ');tmp.set(0,.60-.12*l,-.62+1.02*l).applyQuaternion(qe).add(pivot);camera.position.copy(tmp);
  const base=portrait?74:62;camera.fov=2*Math.atan(Math.tan(base*Math.PI/360)/zoomFondu)*180/Math.PI;visee=0;
 }else{
  camera.position.set(p.x,oeil,p.z);camera.rotation.set(pitch,yaw,0,'YXZ');visee+=(Number(vise)-visee)*(1-Math.exp(-dt*13));
  const optique=weaponOptic(game.weapon),base=(tiers?64:67)+(portrait?9:0);camera.fov=optique?base+(magnifiedFov(base,optique.magnification)-base)*visee:base;
  if(tiers){const D=3.1,a={x:p.x,y:oeil-.11,z:p.z},b={x:p.x+Math.sin(yaw)*D*Math.cos(pitch)+Math.cos(yaw)*.5,y:oeil-Math.sin(pitch)*D,z:p.z+Math.cos(yaw)*D*Math.cos(pitch)-Math.sin(yaw)*.5};let u=1;cover.cameraEnd(b);b.y=Math.max(b.y,(bas?hauteurAssaut(b.x,b.z):Y0)+.3);
   for(const o of cameraColliders){const t=shotIntersection(a,b,o);if(t!==null)u=Math.min(u,Math.max(0,t-.05));}u=smoothShoulderBoom(camera,u,game.time,a,{reduced:settings.reduceMotion});camera.position.set(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u);}
 }
 if(!tiers&&!auPoste&&!settings.reduceMotion)applyFPSCameraMotion(camera,game,{yaw,active:running&&!paused&&!fini});else camera.userData.fpsMotion?.driver.reset();
 if(secousse>.0005){const t=temps*41,s=secousse*(settings.reduceMotion?.25:1)/Math.sqrt(zoomFondu);camera.position.y+=Math.sin(t*1.73+1)*s*.6;camera.rotation.z+=Math.sin(t*1.13+2)*s*.32;camera.rotation.x+=Math.sin(t*1.57)*s*.22;}
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const ads=flatSightPose(weaponOptic(game.weapon),visee);weapon.position.set(ads.x,ads.y,ads.z);weapon.rotation.set(0,ads.yaw,ads.roll);MELEE_POSE.apply(weapon,game);weapon.visible=!tiers&&!auPoste;cover.show(tiers);
}

// ---- partie
function commencer(depuis=lireI3(hero).vague){footfalls.reset();pas?.pause();
 $('echec').open&&$('echec').close();writeHidden($('fin'),true);
 game.mode='campaign';game.reset(hero);game.configureWeaponAccess({mode:'campaign',level:16});game.enableArmorShield?.();game.enableProjectedShields();
 Object.assign(game,{nextWave:Infinity,toSpawn:0,spawned:0,spawnTimer:Infinity,enemies:[],ordreTroopers:false,campaignArrivalPolicy:true,wave:5});
 bas=false;rendusFin=tuesRendus=0;geste=null;suiteFile=null;file.scene=false;poserTraversee();quitterPoste();acteurs.vider();foyers.vider();ruines.reset?.();fx.vider();admt.remettre();assaut.reprendre(depuis);scenes.remettre();armes.reset?.();colliders=volumes();game.replaceObstacles(colliders);colliders=game.obstacles;cameraColliders=colliders.map(b=>({...b,hx:b.hx+.12,hz:b.hz+.12}));
 Object.assign(game.player,{x:DEPART.x,z:DEPART.z,elevation:Y0,verticalSpeed:0,grounded:true,crouched:false});yaw=DEPART.yaw;pitch=-.03;etat='arrivee';attente=depuis?12:33;lumiere.vers(ETAPES[depuis],true);fini=false;rouge=0;sirene=14;file.length=0;lacher();writeHidden($('alerte'),true);dire('');
 weapon.userData.setVariant(game.weaponIndex);tenue();bras?.fit();running=true;paused=false;hud.setVisible(true);hud.setCompanionAvailable(true);pause.setVisible(true);
 if(depuis)jouer(VOIX.REPRISE(depuis));else{scenes.releve(()=>game.player);jouer(VOIX.RELEVE,()=>scenes.descendre?.());}
}
function agir(){if(!running||paused)return;if(bas){tableDeGarde();return;}if(fini)return;if(auPoste)quitterPoste();else if(presAffut(game.player))prendre();}
/** Le sol sous les pieds : la dalle du sommet, ou la vallée. */
function poserTraversee(){const h=creerTraversee();Object.assign(traversee,h,bas?{surfaces:()=>[{id:'vallee',height:0,surface:'dirt'}],height:hauteurAssaut,canWalk:marcheBas}:{});game.player.worldCanWalk=traversee.canWalk;}
/** Une heure après : le héros est descendu. La table de garde, les vivants, et la place vide. */
async function descendre(){
 etat='descente';alerte=0;writeHidden($('alerte'),true);writeText($('noir-texte'),'Une heure plus tard, au pied de la falaise');$('noir').classList.add('la');sons.arreter();lacher();
 await Promise.all([scenes.bas(),new Promise(f=>setTimeout(f,1900))]);if(!running)return;
 bas=true;if(auPoste)quitterPoste();poserTraversee();colliders=volumesBas();game.replaceObstacles(colliders);colliders=game.obstacles;cameraColliders=colliders.map(b=>({...b,hx:b.hx+.12,hz:b.hz+.12}));
 Object.assign(game.player,{x:ARRIVEE_BAS.x,z:ARRIVEE_BAS.z,elevation:hauteurAssaut(ARRIVEE_BAS.x,ARRIVEE_BAS.z),verticalSpeed:0,grounded:true,crouched:false});yaw=ARRIVEE_BAS.yaw;pitch=-.10;resetShoulderBoom(camera);writeHidden($('remparts'),true);writeHidden($('admt'),true);
 etat='bas';temps_bas=0;jouer(VOIX.TABLE.bastien);setTimeout(()=>$('noir').classList.remove('la'),700);
}
let temps_bas=0;
/** Les gros engins abattus brûlent sur place : flammes et fumée tenues par les lots d'effets, huit foyers au plus. */
const foyers={L:[],n:0,allumer(x,y,z,k){const o={x,y,z,k,vie:150,t:0};if(this.L.length<8)this.L.push(o);else this.L[this.n++%8]=o;},vider(){this.L.length=0;},
 avancer(dt){for(const o of this.L){if(o.vie<=0)continue;o.vie-=dt;if((o.t-=dt)>0)continue;o.t=.20+Math.random()*.12;const f=Math.min(1,o.vie/40);fx.bouffee(o.x,o.y+.35,o.z,{n:1,feu:f>.25?2:1,taille:1.15*o.k*(.6+.4*f),couleur:0x3b3634,vy:2.3,duree:1.9,etale:.55*o.k});}}};
const presTable=()=>bas&&Math.hypot(game.player.x-TABLE_GARDE.x,game.player.z-TABLE_GARDE.z)<TABLE_GARDE.portee;
/** Toucher la tasse, puis la garder ; s'éloigner, c'est la laisser. */
function tableDeGarde(){
 if(geste===null&&presTable()){geste='tiede';jouer([VOIX.TABLE.tiede]);vibrer(30);}
 else if(geste==='tiede'){geste='garde';scenes.prendreTasse();sons.coup('culasse',.10,2.4);jouer(VOIX.TABLE.garder,venirMara);}
}
function venirMara(){if(etat!=='bas')return;etat='mara';scenes.entrerMara();}
function tickBas(dt){
 temps_bas+=dt;const p=game.player,d=Math.hypot(p.x-TABLE_GARDE.x,p.z-TABLE_GARDE.z);
 if(geste==='tiede'&&d>3.6){geste='laisse';jouer(VOIX.TABLE.laisser,venirMara);}
 if(etat==='mara'&&scenes.maraArrivee()){etat='canal';noterTasse();jouer(VOIX.TABLE.mara(rendusFin),()=>{etat='sortie';$('noir').classList.add('la');writeText($('noir-texte'),'');attente=1.9;});}
}
/** La tasse gardée suit le joueur dans l'histoire. */
function noterTasse(){try{localStorage.setItem('pink-wars-tasse-roche-v1-'+hero,geste==='garde'?'gardee':'laissee');}catch{}}
function reglerZoom(sens=1){if(!auPoste)return;const n=ADMT.zooms.length;zoom=sens===2?(zoom+1)%n:clamp(zoom+sens,0,n-1);sons.coup('culasse',.12,2.2);}
function perdre(cause){
 if(!running)return;running=false;document.exitPointerLock?.();lacher();sons.arreter();const mur=cause==='remparts';writeText($('echec-titre'),mur?'Les remparts ont cédé':'Tu es à terre');
 writeText($('echec-texte'),mur?'La porte du refuge est ouverte. Vise d’abord ceux qui l’attaquent.':'Quand l’ADMT est bloquée, quitte-la et mets-toi à couvert.');showMissionResult({kind:'failure',mission:'counterattack',characterId:hero,title:$('echec-titre').textContent,description:$('echec-texte').textContent,actions:[{label:'Reprendre à la dernière vague',action:()=>commencer()},{label:'Retour à la carte',href:'./index.html?screen=chapters'}]});
}
function gagner(){
 if(fini)return;fini=true;noterI3(hero,{vague:0,fini:true});rendusFin=assaut.rendus.length;attente=0;jouer(VOIX.APPEL,()=>void descendre());
}
function conclure(){
 $('noir').classList.remove('la');running=false;lacher();document.exitPointerLock?.();sons.arreter();hud.setVisible(false);pause.setVisible(false);writeHidden($('remparts'),true);writeHidden($('admt'),true);dire('');document.body.classList.remove('en-jeu');
 const F=$('fin');F.replaceChildren();writeHidden(F,false);const L=contreAttaqueLiens(hero,location.search),mandatory=missionReturnURL(hero,{level:16,beat:'ordre-contre-attaque',suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});if(mandatory)L.suite=L.planque=mandatory;const lien=(t,u,k)=>{const a=document.createElement('a');a.textContent=t;a.href=u;if(k)a.dataset[k]='';return a;};
 mountMissionDebriefAppearance(F,{mission:'counterattack',characterId:hero});
 mountMissionSms(document,F,{level:16,characterId:hero,thread:contreAttaqueFil(hero,{tasse:geste==='garde',rendus:rendusFin}),stamp:'Interlude III · compte rendu',links:{home:lien('Accueil',L.accueil),next:lien('Mission suivante',L.suite),hideout:lien('Retour planque',L.planque,'hideoutReturn')}});
}
function evenementsAssaut(){
 const p=game.player;
 for(const e of assaut.vider()){
  if(e.type==='vague'){lumiere.vers(ETAPES[e.i]);const v=VAGUES[e.i];alerter(v.titre,2.4,true);parler(v.annonce,5.5,'Bastien');sirene=9;if(!e.i)scenes.finReleve();vibrer(160);}
  else if(e.type==='abattu'){if(e.forme==='brute'||e.forme==='bulwark'||e.forme==='stalker'&&Math.random()<.5)foyers.allumer(e.x,e.y,e.z,e.forme==='stalker'?.6:1);acteurs.abattre({...e,id:e.id});if(e.forme!=='soldat')sons.loin(Math.hypot(e.x-p.x,e.z-p.z)*.5);}
  else if(e.type==='touche'){acteurs.touche(e.id,e.at);touche=.10;}
  else if(e.type==='tir'){
   acteurs.tir(e.id);const a=acteurs.bouche(e.id,oa);
   if(e.cible==='joueur'){ob.set(p.x,p.elevation+(p.crouched?.6:1.2),p.z);if(!e.touche)ob.add(tmp.set((Math.random()-.5)*3.4,(Math.random()-.2)*2.4,(Math.random()-.5)*1.5));else if(!degatsBloques(a)){game.damage(e.degats,{x:a.x,z:a.z});secousse=Math.max(secousse,.03);}}
   else if(e.cible==='mur')ob.set(1.2+(Math.random()-.5)*7,.5+Math.random()*1.7,-5.6);
   else{const d=assaut.defenseurs.find(q=>q.id===e.cible);ob.set(d.x+(e.touche?0:(Math.random()-.5)*2),d.y+(e.touche?1.1:.5+Math.random()),d.z);}
   fx.trait(a,ob,{couleur:0xff4a3c,vitesse:150,longueur:2.6});if(e.cible==='mur')fx.bouffee(ob.x,ob.y,ob.z,{n:1,taille:.5,couleur:0x6d6058,feu:1});sons.loin(Math.hypot(a.x-p.x,a.z-p.z));
  }
  else if(e.type==='riposte'){acteurs.tir(e.id);const a=acteurs.bouche(e.id,oa);ob.set(e.x,e.y,e.z);if(!e.touche)ob.add(tmp.set((Math.random()-.5)*2,Math.random(),(Math.random()-.5)*2));fx.trait(a,ob,{couleur:0xff9cc8,vitesse:170,longueur:2.2,epaisseur:.026});if(Math.random()<.6)sons.loin(Math.hypot(a.x-p.x,a.z-p.z)+16);}
  else if(e.type==='zoz'){acteurs.zozTire(e);const a=acteurs.bouche('zoz',oa);ob.set(e.x,e.y,e.z);fx.trait(a,ob,{couleur:0x6cc4ff,vitesse:200,longueur:3.6,epaisseur:.05});fx.flash(a.x,a.y,a.z+.4,.5,0x6cc4ff);}
  else if(VOIX.RIDEAU[e.type]){jouer(VOIX.RIDEAU[e.type]);if(e.type==='rideau-ferme'){sons.coup('gravats',.5,.6);vibrer(90);}}
  else if(e.type==='rideau-obus'){scenes.obusTreuil(e);const d=Math.hypot(e.x-p.x,e.z-p.z);sons.explosion(d);secousse=Math.max(secousse,.12);vibrer(260);file.length=0;dire('');setTimeout(()=>{if(running&&!bas&&assaut.phase!=='perdu')jouer(VOIX.RIDEAU.silence);},3600);}
  else if(e.type==='reddition'){if(!evenementsAssaut.vu){evenementsAssaut.vu=true;jouer(VOIX.REDDITION);alerter('NE TIRE PAS · ILS SE RENDENT',3);}}
  else if(e.type==='rendu-tue'){if(e.source!=='defense'&&!tuesRendus++)jouer(VOIX.TUES);}
  else if(e.type==='defenseur-bas')parler(e.nom+' est au sol ! Couvre les remparts, on s’en occupe.',3.6,'Bastien');
  else if(e.type==='mur'){alerter('REMPARTS À '+e.reste+' %',2,true);parler(e.reste>30?'La porte encaisse. Nettoie le pied de la falaise !':'La porte va lâcher ! Tire au pied, tout de suite !',4,assaut.roche.absent||assaut.rideau.etat!=='ouvert'?'Bastien':'Sergente Roche');}
  else if(e.type==='mortier'){alerter('MORTIER · À COUVERT',2.4,true);sons.siffle(3.1);vibrer(90);}
  else if(e.type==='impact'){fx.explosion(e.x,Y0,e.z,1.1);const d=degatsObus(e,p,auPoste);sons.explosion(Math.hypot(e.x-p.x,e.z-p.z));secousse=Math.max(secousse,.16);vibrer(220);if(d)game.damage(d,{x:e.x,z:e.z});}
  else if(e.type==='vague-finie'){etat='repit';attente=REPIT;noterI3(hero,{vague:e.i+1});alerter('VAGUE REPOUSSÉE',2.2);const L=VOIX.REPIT[e.i]||(assaut.rendus.length||tuesRendus?VOIX.APRES_REDDITION(assaut.rendus.length):null);if(L)attente=Math.max(REPIT,jouer(L)+3);}
  else if(e.type==='victoire'){etat='fin';alerter('LE REFUGE A TENU',3);gagner();}
  else if(e.type==='perdu')perdre('remparts');
 }
}
/** un tir qui touche est arrêté par ce qui se trouve vraiment entre lui et le joueur */
function degatsBloques(a){const p=game.player,b={x:p.x,y:p.elevation+(p.crouched?.55:1.2),z:p.z};if(auPoste)return false;return colliders.some(o=>segmentBox(a,b,o)!==null)||(impactSol(a,b)??1)<.97;}
function viser(){
 const f=new T.Vector3();camera.getWorldDirection(f);const from=camera.position.clone(),to=from.clone().addScaledVector(f,150);let t=1;
 for(const o of game.combatObstacleCandidates(from,to)){const h=shotIntersection(from,to,o);if(h!==null)t=Math.min(t,h);}const g=impactSol(from,to);if(g!==null)t=Math.min(t,g);const e=assaut.toucher(from,to,t);if(e)t=e.t;
 const o=new T.Vector3();if(!(view==='third'&&readTpsMuzzle(T,rig?.model,game.nextDualHand,o))){const m=weapon.userData.flashFor?.(game.nextDualHand)||weapon.userData.flash;if(m)m.getWorldPosition(o);else o.copy(from).addScaledVector(f,.23);}
 const direction=from.lerp(to,t).sub(o);return {origin:o,direction:direction.dot(f)>.025?direction.normalize():f};
}
function heros(dt,marche,sprint,tire){
 tenue();const p=game.player,m=rig?.model;if(!m)return;m.root.visible=view==='third'&&!auPoste;m.root.position.set(p.x,p.elevation,p.z);cover.place(m.root);m.root.rotation.y=cover.yaw(yaw);
 if(m.weapon!==game.weaponIndex)m.setWeapon(game.weaponIndex);
 const visible=m.root.visible,reveal=visible&&!m.root.userData.pwPosePresented;m.root.userData.pwPosePresented=visible;const travel=campaignHeroMotion(game,{dt,ground:visible,sprintHint:sprint,suppressed:!visible});
 if(visible)m.animate(game.time,travel.moving,0,0,Number(tire),dt,{...heroFlightFlags(p),...travel,presentationSnap:travel.presentationSnap||reveal,firing:!!tire,bareHead:helmetRemoved(),...tpsAimFrame(T,{camera,enabled:true,aiming:visee>.2||tire,game,enemies:[]})});
}
function evenements(){
 for(const e of game.drainEvents()){
  armes.event(e);armor.handle(e);if(e.type==='charge-blast'){assaut.eclat(e.x,e.y,e.z,e.radius||5,150,'joueur');sons.explosion(Math.hypot(e.x-game.player.x,e.z-game.player.z));}
  if(audio?.state==='running'){
   if(e.type==='shot'&&!e.hostile)playLaserShot(audio,e,e.power||1,game.weapon.id);
   else if(e.type==='impact'&&!e.splash&&!e.launcher){
    const p=game.player;
    playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-p.x,e.z-p.z),power:e.power});
   }else playEnemyEvent(audio,e,{game,yaw});
  }
  if(e.type==='over'){perdre('joueur');return;}
 }
}
function tick(dt,fluide){
 temps+=dt;lumiere.avancer(dt,temps,etat==='vague',fx);const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),t=touch.state;
 if(hud.isOpen){lacher();return;}if(c.pause){pause.show();return;}
 const lent=sens/Math.max(1,zoomFondu*.9);
 yaw-=((c.lookX||0)*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD)*lent;pitch=clamp(pitch-((c.lookY||0)*1.35*dt+(t.lookDY||0)*TOUCH_LOOK_PITCH)*lent,-1.29,1.25);t.lookDX=t.lookDY=0;
 const p=game.player,x=auPoste?0:clamp((c.moveX||0)+t.x,-1,1),z=auPoste?0:clamp((c.moveZ||0)+t.z,-1,1);let tire=false,sprint=false;
 // au poste, le bouton de visée change le grossissement : un appui, un cran
 const vm=!!(aimHeld||c.aim);if(auPoste){if(vm&&!viseAvant||!!t.aim!==tactileAvant)reglerZoom(2);const b=borneVisee(yaw,pitch);yaw=b.yaw;pitch=b.pitch;}else yaw=meleeCameraYaw(game,yaw,dt);viseAvant=vm;tactileAvant=!!t.aim;
 if(c.interact){if(!auPoste&&helmetRemoved()&&!presAffut(p))hud.helmet?.toggle();else agir();}
 if(c.reload)auPoste?admt.recharger():game.reload();if(c.next&&!auPoste)game.cycleWeapon();
 const vise=!auPoste&&!!(vm||t.aim);sprint=!vise&&!!(c.sprint||t.sprint||touchSprint);const saut=!auPoste&&(jumpEdge||c.jump||t.jump);
 const S=fluide.slices(dt);for(let i=0;i<S.count;i++){const h=S.dt??dt/S.count,cm=auPoste?null:cover.step(p,colliders,{dt:h,x,z,yaw,allow:view==='third'&&!!rig,jump:saut,aim:vise||held||c.fire||t.fire});if(cm?.newYaw!=null)yaw=cm.newYaw;
  game.step(h,{x,z,yaw,moveYaw:c.moveYaw??yaw,coverMove:cm,sprint:!cm&&sprint,jump:saut,jumpPressed:!auPoste&&i===0&&(jumpEdge||c.jumpPressed),crouchToggle:!auPoste&&i===0&&(crouch||c.crouchToggle),gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:t.x!==0||t.z!==0});}
 jumpEdge=crouch=false;secousse*=Math.exp(-dt*7);if(auPoste)Object.assign(p,{x:AFFUT.x,z:AFFUT.z,crouched:false});
 const contact=footfalls.step(dt,p,{active:!auPoste&&audio?.state==='running'});if(contact)pas?.play('concrete',{destination:audio.destination,crouched:contact.crouched,speed:contact.speed,foot:contact.foot,landing:contact.kind==='landing'});
 poserTourelle(dt);placerCamera(dt,vise);
 if(auPoste){suitLock.clear();servir(dt,held||t.fire||c.fire);melee=charge=false;}
 else{
  servir(dt,false);if(melee||c.melee)game.melee(viser().direction);if(charge||c.charge){const a=viser();game.throwCharge(a.origin,a.direction);}melee=charge=false;
  tire=fire.requested(held||t.fire||c.fire,game.weapon,game.time);const n=game.ammo[game.weaponIndex];
  const a=game.suitStats?.level>=6?viser():null;
  if(a)suitLock.update({game,camera,origin:a.origin,direction:a.direction,viewport:$('world'),enemies:assaultLockRoster(assaut)});
  else suitLock.clear();
  if(tire||game.charge){const ray=a??viser();suitLock.fire(game,tire,dt,ray.origin,ray.direction);}else{game.triggerHeld=false;game.semiPending=false;}if(game.ammo[game.weaponIndex]<n)fire.consume();
 }
 evenements();if(!running)return;
 assaut.avancer(dt,{x:p.x,y:p.elevation+1,z:p.z,expose:exposition(p,auPoste)});evenementsAssaut();if(!running)return;
 if(weapon.userData.index!==game.weaponIndex){weapon.userData.setVariant(game.weaponIndex);bras?.fit();}
 weapon.userData.setMovementState?.({time:game.time,dt,velocity:game.playerVelocity,yaw,pitch,grounded:p.grounded&&!p.jetpackActive,verticalSpeed:p.verticalSpeed,crouched:p.crouched,aiming:visee,sprinting:sprint,tracked:auPoste||view==='third'});
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0});
 weapon.userData.setFlash?.(true,game.time);weapon.userData.animateHands?.(Number(tire),tire?.34:.18,game.reloadRemaining>0?.8:0,dt);
 heros(dt,Math.abs(x)+Math.abs(z)>.17,sprint,tire);acteurs.avancer(dt,temps,camera);ruines.update(dt);foyers.avancer(dt);armes.update(game,dt,camera);armor.update(game,dt);fx.obus(assaut.obus,Y0);fx.reperer(assaut.ennemis,auPoste,renderer.getPixelRatio());fx.avancer(dt,camera);
 companion.update(dt,{game,camera,active:!auPoste,escort:true,assistance:false,torchEnabled:false,tracked:false,reloadGun:view==='third'?rig?.model.gun:weapon,audioContext:audio,sound:settings.sound!==false});if(auPoste)companion.root.visible=false;
 // déroulé : arrivée, vagues, répit, fin
 if(attente>0&&(attente-=dt)<=0){attente=0;if(etat==='sortie')return void conclure();assaut.lancer(assaut.vague+1);etat='vague';}
 sirene=Math.max(0,sirene-dt);sons.boucle('sirene',sirene>0?.42:etat==='vague'?.07:0,1,.5);sons.boucle('tourne',auPoste&&Math.hypot(c.lookX||0,c.lookY||0)>.15?.10:0,1.2);
 scenes.avancer(dt,temps,p,bas);if(bas)tickBas(dt);affichage(dt);
}
function affichage(dt){
 const p=game.player,E=$('remparts'),m=Math.round(assaut.mur),v=Math.max(0,assaut.vague);writeHidden(E,bas||etat==='fin'||etat==='descente');E.classList.toggle('moyen',m<=60&&m>30);E.classList.toggle('bas',m<=30);$('rempart-barre').style.transform='scaleX('+(m/100)+')';writeText($('rempart-titre'),'REMPARTS '+m+'%');
 writeText($('reste'),etat==='vague'?'V'+(v+1)+'/'+VAGUES.length+' · '+assaut.reste:etat==='fin'?'TERMINÉ':'DANS '+Math.max(1,Math.ceil(attente))+' S');
 writeHidden($('admt'),bas||!auPoste&&admt.etat==='prete'&&admt.chaleur<.02);const bloquee=admt.etat==='surchauffe';$('admt').classList.toggle('bloquee',bloquee);
 writeText($('admt-etat'),bloquee?'SURCHAUFFE · '+admt.reste.toFixed(1)+' S':admt.etat==='recharge'?'BANDE · '+admt.reste.toFixed(1)+' S':'ADMT · CHAUFFE');writeText($('admt-bande'),String(admt.bande));$('admt-chaleur').style.transform='scaleX('+admt.chaleur.toFixed(3)+')';writeText($('admt-zoom'),'×'+String(ADMT.zooms[zoom]).replace('.',','));
 touche=Math.max(0,touche-dt);writeHidden($('mire'),!auPoste);$('mire').classList.toggle('lunette',zoomFondu>1.4);$('mire').classList.toggle('touche',touche>0);$('reticle').hidden=auPoste||visee>.5;
 const danger=etat!=='fin'&&sirene>0?.16+.12*Math.sin(temps*5.2):0;rouge+=(danger-rouge)*Math.min(1,dt*6);const o=rouge<.01?'0':rouge.toFixed(2);if($('voile-rouge').style.opacity!==o)$('voile-rouge').style.opacity=o;
 if(sousTitre&&temps>sousTitre)dire('');if(!sousTitre){if(file.length){const [t,d,q,signe]=file.shift();dire(t,d,q);if(signe==='couper')scenes.couperCanal();if(!file.length)file.scene=false;}else if(suiteFile){const f=suiteFile;suiteFile=null;f();}}if(alerte&&temps>alerte){alerte=0;writeHidden($('alerte'),true);}
 if(bas){hud.setContext(geste===null&&presTable()?'Toucher la tasse':geste==='tiede'?'Garder la tasse':'');const g=geste===null;
  hud.setObjective({label:'APRÈS',detail:g?'La table de garde':geste==='tiede'?'Garde-la, ou éloigne-toi':'',guided:g,guidance:g?arrowGuidance(p,TABLE_GARDE,yaw):null});hud.update(game);return;}
 const couvert=admt.etat==='surchauffe'||assaut.obus.length>0,but=couvert?BUT_ABRI:AFFUT,guide=!auPoste&&etat!=='fin'&&etat!=='descente'&&!(couvert&&dansAbri(p));
 hud.setContext(etat==='fin'||etat==='descente'?'':auPoste?'Lâcher l’ADMT':presAffut(p)?'Prendre l’ADMT':'');
 hud.setObjective({label:'CONTRE-ATTAQUE',detail:etat==='fin'||etat==='descente'?'L’appel des postes':couvert?'Mets-toi à couvert pendant que l’ADMT refroidit':auPoste?'Repousse la vague : protège les remparts au pied de la falaise':'Rejoins l’ADMT au bout du balcon',guided:guide,guidance:guide?arrowGuidance(p,but,yaw):null});hud.update(game);
}

let profile=null;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
const charger=(v,t)=>{const bar=$('load-bar');if(!/pas pu se charger/i.test(t))bar.value=Math.max(bar.value,v);writeText($('load-text'),t);};
async function boot(){
 document.documentElement.dataset.universe=bleu?'blue':'pink';
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,true),preferWebGL:true};
 const mobile=!!(profile.phone||profile.tablet),low=mobile||profile.headset||['low','performance'].includes(profile.artQuality),compact=low||profile.economy===true;
 const fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=fluide.renderer;const canvas=fluide.canvas||$('world');canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();interruptAssault(Error('Contexte WebGL perdu'));});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(67,innerWidth/innerHeight,.065,900);camera.rotation.order='YXZ';scene.add(camera);scene.background=new T.Color(0x2b2438);scene.fog=new T.FogExp2(0x57455f,.0011);addEventListener('resize',resize);resize();
 lampe.castShadow=true;lampe.shadow.mapSize.setScalar(compact?1024:2048);Object.assign(lampe.shadow.camera,{near:1,far:140});lampe.shadow.bias=-.0004;lampe.shadow.normalBias=.03;scene.add(lampe,lampe.target,voute);preparerNuit();
 const racine=new T.Group();racine.name='Sommet / décor Blender';scene.add(racine);rendu=createM18Rendu(T,racine,{compact,dossier:'vallee',renderer,niveaux:compact,geometryFiles:{vallee:'vallee-coeur.bin.gz?v=1'}});rendu.reste.setRGB(.44,.40,.50);
 // La vraie montagne du refuge, 1 280 m : la même que dans la sortie en véhicule. Téléphone : une étape à la fois.
 const souffle=()=>new Promise(r=>setTimeout(r,0)),etapes=[
  ()=>rendu.zone('vallee'),()=>rendu.zone('antre'),()=>rendu.zone('rideau'),()=>rendu.zone('sommet').then(()=>charger(.22,'La montagne…')),
  async()=>{await chargerMontagne();degagerSommet(massif());montagne=await creerDecorMontagne(T,racine,{renderer,compact,rendu});charger(.40,'Le col…');},
  async()=>{const relief=matifier((await readBlenderAsset(new URL('./assets/vallee/vallee-coeur.glb.gz?v=1',import.meta.url))).root);relief.name='Vallée / sol';relief.traverse(m=>{if(m.isMesh){m.castShadow=!/Sol naturel/i.test(m.name);m.receiveShadow=true;}});racine.add(relief);},
  async()=>{racine.add(await chargerEntree());}];
 charger(.06,'La vallée…');if(compact)for(const f of etapes){await f();await souffle();}else await Promise.all(etapes.map(f=>f()));charger(.46,'Le ciel…');
 // La vallée a été cuite pour être vue d'en bas : ses blocs sont aussi dessinés par l'arrière, vus du sommet.
 rendu.zones.get('vallee').group.traverse(o=>{if(o.isMesh&&!o.material.transparent&&o.material.side===T.FrontSide){o.material.side=T.DoubleSide;o.material.shadowSide=T.FrontSide;}});
 const zs=rendu.zones.get('sommet');scene.environment=zs.env;scene.environmentIntensity=zs.KE;lumiere=creerLumiere(T,{renderer,scene,lampe,voute,montagne,reste:rendu.reste});
 sons=creerSons(()=>settings.sound!==false?audio:null);fx=creerEffets(T,scene,{compact});assaut=creerAssaut({ligne:(a,b)=>obstacle(a,b)});
 charger(.5,'Équipement…');
 const creerArme=()=>buildGun({mats,gloves,sleeve:true,makeFlash:()=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;return f;}}),textures=n=>compact?createRefugeHeroTextureLoader(T,n):undefined;
 weapon=creerArme();bras=dressRebuiltFPSArms(T,weapon,characterForId(hero),{loadHeroTexture:textures(640)});camera.add(weapon);attachViewmodelLight(camera,{rim:accent});
 companion=createCampaignPlayerCompanion(T,scene,hero);armes=createCampaignCombatEffects(T,scene,hero,{low});
 traversee=creerTraversee();game=new ArenaGame(volumes(),Math.random,traversee,hero);game.mode='campaign';game.reset(hero);
 // Les armes à main et les grenades du joueur touchent aussi les assaillants.
 const cibleAvant=game.campaignPropTarget,impactAvant=game.onCampaignPropImpact;
 game.campaignPropTarget=(a,b,max,balle)=>{
  const prior=cibleAvant?.call(game,a,b,max,balle)??null;
  if(balle?.hostile||balle?.companion)return prior;
  const hit=assaut.toucher(a,b,prior?.t??max);
  if(!hit)return prior;
  const enemy=hit.ennemi;
  return {t:hit.t,i3:hit,visualTargetId:enemy.id,zone:hit.zone==='tete'?'head':'torso',surface:enemy.T.humain?'fabric':'metal'};
 };
 game.onCampaignPropImpact=(target,hit)=>{
  if(!target?.i3)return impactAvant?.call(game,target,hit);
  const {bullet,at}=hit,{ennemi:enemy}=target.i3;
  const damage=(game.projectileDamageOf?.(bullet,at)??bullet.damage)*(target.zone==='head'?1.8:1);
  const applied=assaut.blesser(enemy,damage,'joueur',at);
  if(applied&&isEnemyLaserHit({type:'impact',enemy:true,weapon:bullet.weapon,reflected:bullet.reflected,splash:bullet.splash,launcher:bullet.grenade})){
   const source={x:bullet.originX??game.player.x,z:bullet.originZ??game.player.z};
   acteurs?.impactLaser(enemy,at,source,damage,target.zone);
  }
  return applied;
 };
 ruines=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:compact?5:9});
 charger(.58,'Assaillants et défenseurs…');acteurs=await creerActeurs(T,scene,{usine:createEnemyFactory(mats,{detail:low?'low':'high'}),assaut,ruines,compact,onProgress:v=>charger(.58+.2*v,'Assaillants et défenseurs…')});
 renderer.localClippingEnabled=true;scenes=creerScenes(T,{scene,rendu,acteurs,assaut,sons,fx});
 armor=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>weapon,getLeftController:()=>null,canControl:()=>running&&!paused&&!auPoste,low,accent,listener:()=>game.player,audio:()=>settings.sound!==false&&audio?.state==='running'?audio:null,haptic:()=>{}});
 const lampes=createLightBudget(T,scene,{ignorer:[racine]});
 const action=(k,v)=>{if(k==='sprint'){touchSprint=!!v;return;}if(!running||paused)return;if(k==='interact')agir();else if(auPoste){if(k==='reload')admt.recharger();}else if(k==='reload')game.reload();else if(k==='next')game.cycleWeapon();else if(k==='crouch')crouch=true;else if(k==='melee')melee=true;else if(k==='charge')charge=true;};
 hud=mountCombatHud({characterId:hero,aimView:()=>({camera,view,active:running&&!paused&&!auPoste}),onAction:action});
 pause=createPauseMenu({title:'Interlude III — Ordre contre-attaque',canOpen:()=>running&&etat!=='descente'&&etat!=='sortie',view:{getView:()=>view,onSelect:choisirVue,canChange:n=>n==='fps'||!!rig},
  onPause(){paused=true;footfalls.reset();pas?.pause();lacher();audio?.suspend?.();},onResume(){paused=false;audio?.resume?.().catch(()=>{});},onRestart(){pause.hide(false);noterI3(hero,{vague:0});commencer(0);},onCheckpoint(){commencer();},
  onHome:()=>location.assign('./index.html?screen=chapters'),onVR:()=>{throw Error('Le casque n’est pas pris en charge dans cet interlude.');}});
 pause.setVisible(false);hud.setVisible(false);
 touch=createPinkWarsTouch(canvas,{onFire(v){son();held=v;if(held)fire.press(game.time);},onJump:()=>{jumpEdge=true;},onInteract:agir,onNext:()=>action('next'),onReload:()=>action('reload'),onCrouch:()=>action('crouch'),onPause:()=>pause.show(),swipeLook:true,
  onAimView:a=>{if(auPoste)return false;const v=a==='enter'?'fps':'third';return view!==v&&choisirVue(v);}});
 clavier(canvas,action);charger(.82,'Préparation de l’image…');
 await installPinkWarsSoldier(T,scene,hero,mats,{loadHeroTexture:textures(512)}).then(v=>{rig=v;v.model.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});v.model.root.visible=false;}).catch(()=>{view='fps';});
 // À contre-jour sous un ciel couchant, les personnages reçoivent un peu plus de ciel que la roche déjà cuite : on distingue leurs volumes.
 const deboucher=(o,k)=>o?.traverse(m=>{if(m.isMesh)for(const q of [].concat(m.material))if(q?.isMeshStandardMaterial&&!q.envMap){q.envMap=zs.env;q.envMapIntensity=zs.KE*k;}});
 for(const o of scene.children)if(o!==racine&&o!==camera&&o.name!=='Interlude III / effets')deboucher(o,o===rig?.model.root?2.8:2.1);
 // Robots, soldats et effets sont compilés avant le départ : aucun à-coup à l'arrivée d'une vague.
 poserTourelle(0);camera.position.set(1.2,34,-12);camera.lookAt(1,2,30);const caches=[];scene.traverse(o=>{if(!o.visible&&!racine.getObjectById(o.id)){caches.push(o);o.visible=true;}});lampes.tenir();
 if(compact)allege=rendreCopies(scene.children.filter(o=>/^(Humain|GHJU|LYLU|Articulated weapon|BR-11)/.test(o.name)));
 montagne.suivre(camera,0,true);await rendu.prechauffer({renderer,scene,camera});await fluide.prewarm(scene,camera).catch(()=>{});renderer.render(scene,camera);for(const o of caches)o.visible=false;
 const dessiner=()=>{ambiance(game.player);montagne.suivre(camera,1/60);if(compact)rendu.eloigner(camera.position,{pres:14,loin:auPoste?90:44});lampes.tenir();updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!fini,walls:game?.obstacles||[],floor:game?.player?.elevation,mobile:profile.phone||profile.economy});renderer.render(scene,camera);};
 const frame=now=>{requestAnimationFrame(frame);try{const dt=fluide.tick(now)||1/60;if(document.hidden||frame.fige||!running||paused){suitLock.clear();return;}tick(dt,fluide);dessiner();}catch(e){if(!frame.vu){frame.vu=true;interruptAssault(e);}}};
 const s=lireI3(hero),d=params.get('resume')==='0'?0:s.vague;charger(1,'Prêt');$('partir').hidden=false;if(d)writeText($('partir'),'Reprendre à la vague '+(d+1));
 $('partir').onclick=()=>{son();$('load').hidden=true;document.body.classList.add('en-jeu');commencer(d);};$('admt').onclick=()=>{if(running&&!paused&&auPoste)admt.recharger();};$('reprendre').onclick=()=>{son();commencer();};
 if(params.get('autostart')==='1')$('partir').click();else $('partir').focus({preventScroll:true});requestAnimationFrame(frame);
 if(params.has('debug'))window.__I3={get scenes(){return scenes;},descendre,get geste(){return geste;},lumiere,montagne,get allege(){return allege;},get game(){return game;},assaut,admt,acteurs,scene,rendu,get camera(){return camera;},get rig(){return rig;},etat:()=>({running,paused,etat,auPoste,attente,zoom,yaw,pitch,view,fini,x:game.player.x,z:game.player.z,y:game.player.elevation,hp:game.player.hp,mur:assaut.mur,vague:assaut.vague,reste:assaut.reste,abattus:assaut.abattus,chaleur:admt.chaleur,arme:admt.etat,info:{...renderer.info.render}}),
  figer(v=true){frame.fige=v;},avancer(n=1,dt=1/30){for(let i=0;i<n;i++)if(running)tick(dt,fluide);},dessiner,tp(x,z,a=yaw,b=0){Object.assign(game.player,{x,z,elevation:Y0});yaw=a;pitch=b;},vise(a,b){yaw=a;pitch=b;},feu(v){held=v;},reglerZoom,agir,vue:choisirVue,commencer,sauter(){attente=.01;},vague(i){attente=0;etat="vague";assaut.lancer(i);},gagner(){etat="fin";gagner();},passer(){file.length=0;sousTitre=0;},
  voir(o,v,f=60){hud.setVisible(false);weapon.visible=false;camera.fov=f;camera.position.set(...o);camera.lookAt(...v);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);dessiner();}};
}
function clavier(canvas,action){
 document.addEventListener('keydown',e=>{
  if(!running||paused||e.target?.matches?.('button,input,textarea,select'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat){const k={KeyF:'interact',KeyC:'crouch',KeyR:'reload',KeyE:'next',KeyX:'melee',KeyB:'charge'}[e.code];if(k)action(k);else if(e.code==='KeyV')choisirVue(view==='fps'?'third':'fps');else if(e.code==='Space'||e.code==='KeyJ')jumpEdge=true;}keys.add(e.code);});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',lacher);
 canvas.addEventListener('pointerdown',e=>{if(!running||paused||e.pointerType!=='mouse')return;son();if(e.button===2){aimHeld=true;return;}if(e.button!==0)return;if(document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}return;}held=true;fire.press(game.time);});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('pointerup',e=>{if(e.button===2)aimHeld=false;else if(e.button===0)held=false;});
 addEventListener('wheel',e=>{if(running&&!paused&&auPoste)reglerZoom(e.deltaY<0?1:-1);},{passive:true});
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas){held=aimHeld=false;keys.clear();}});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused){const k=.00235*sens/Math.max(1,zoomFondu*.9);yaw-=e.movementX*k;pitch=clamp(pitch-e.movementY*k,-1.29,1.25);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){lacher();if(running&&!paused&&etat!=='descente'&&etat!=='sortie')pause.show();audio?.suspend?.();}});
}
let assaultInterrupted=false;function interruptAssault(error){if(assaultInterrupted)return;assaultInterrupted=true;running=false;console.error(error);showMissionInterruption({error:error,mission:'counterattack',characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}
boot().catch(interruptAssault);
