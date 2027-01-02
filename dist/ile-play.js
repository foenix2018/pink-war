import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {loadGoelandFlight,spinGoeland} from './goeland.js?v=1';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {visualStance} from './posture-visual.js';
// Chapitre 19, ouverture : un drone d'AEGIS largue le joueur au-dessus de l'île d'ORDRE. Chute libre, réacteurs automatiques
// sous 50 m, assaut de la batterie côtière, porte de la citadelle ; la suite se joue dans niveau19.html.
// Décor cuit dans Blender (tools/blender/ile) ; moteur, HUD, commandes, pause et armes communs au jeu.
import {meleeCameraYaw} from './melee-camera.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js';
import {helmetRemoved} from './helmet-state.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {dressRebuiltFPSArms} from './fps-outfit-arms.js';
import {ArenaGame,traceEnemyHit,segmentBox} from './game-logic.js';
import {createLightBudget} from './light-budget.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {createM01Defenses} from './m01-defenses.js';
import {mountCampaignGuards} from './campaign-human-guards-nano.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-fx.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createEnemyFactory} from './enemies.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preferCampaignPatrol} from './campaign-physical-arrivals.js';
import {characterForId} from './characters.js';
import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js';
import {createFireBuffer} from './fire-input.js';
import {createSurfaceSteps} from './surface-steps.js';
import {playEnemyEvent,playLaserShot,loadCombatSamples,loadRealLaserSample} from './laser-sound.js';
import {normalizeMissionQuality} from './mission-quality.js';
import {saveM19Checkpoint} from './m19-checkpoint-index.js';
import {ETAPES,RELAIS,DEFENSES,GARDES,PATROUILLES,BORNES,obstacles,creerTraversee,hauteurIle,solIle,lireIle,noterIle} from './ile-plan.js';
import {creerChute,LARGAGE} from './ile-chute.js';
import {creerCorps,ecartArrivee,ARRIVEE} from './ile-corps.js';
import {creerRepere} from './ile-repere.js';
import {creerReacteurs,creerSonsChute} from './ile-reacteurs.js';
import {creerMer} from './ile-mer.js';
import {creerAir} from './ile-ciel.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',bleu=hero==='lylu',nom=bleu?'Cara':'Gaby',quality=normalizeMissionQuality(params.get('quality'))||'auto';
const settings=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}})(),sens=Number(settings.sensitivity)||1;
const scene=new T.Scene(),keys=new Set(),SOLEIL=new T.Vector3(-.80,.24,.30).normalize(),accent=bleu?0x80baff:0xef91b4;
let renderer,camera,game,rendu,mer,air,reacteurs,sons,repere,hud,touch,pause,companion,defenses,gardes,fx,armor,ruines,weapon,bras,rig=null,view=readPreferredView();
let chute=null,etape=0,porte=0,porteVoulue=0,yaw=0,pitch=0,secousse=0,running=false,paused=false,quitte=false,audio=null,pas=null,sousTitre=0,alerte=0,temps=0,visuel=0,visee=0;
const footfalls=createFootfallCadence();
let held=false,aimHeld=false,jumpEdge=false,crouch=false,melee=false,charge=false,touchSprint=false,colliders=[],cameraColliders=[],dernierCompte=99,trajet=null;
const hostiles=new Map(),pad=createPinkWarsInput(),fire=createFireBuffer(),cover=createPlayerCover(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const enVol=()=>!!chute&&chute.phase!=='pose';

function son(){
 if(settings.sound===false)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!audio){audio=new A();pas=createSurfaceSteps(audio);void pas.load();void loadCombatSamples(audio);void loadRealLaserSample(audio);void sons.preparer();}if(audio.state==='suspended')void audio.resume().catch(()=>{});}catch{}
}
const lacher=()=>{keys.clear();fire.reset();pad.reset();touch?.reset();held=aimHeld=jumpEdge=crouch=melee=charge=touchSprint=false;};
function dire(texte,duree=4.5,qui=nom){writeText($('sous-titre'),texte?(qui?qui+' — ':'')+texte:'');writeHidden($('sous-titre'),!texte);sousTitre=temps+duree;if(texte&&qui===nom)companion?.say?.('calme',{audio,sound:settings.sound!==false&&audio?.state==='running'});}
function alerter(texte,duree=1.6,feu=false){writeText($('alerte'),texte);$('alerte').classList.toggle('feu',feu);writeHidden($('alerte'),false);alerte=temps+duree;}
const vibrer=ms=>{try{navigator.vibrate?.(ms);for(const p of navigator.getGamepads?.()||[])p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:Array.isArray(ms)?ms.reduce((a,b)=>a+b,0):ms,strongMagnitude:1,weakMagnitude:.7})?.catch?.(()=>{});}catch{}};

// ---- matières des personnages et de l'arme
const metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false}),rose=glow(bleu?0x65b9ff:0xff7bab);
const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),armor:metal(bleu?0x356fa6:0xb64472),armorLight:metal(bleu?0xb6d9e8:0xdec3cf),steel:metal(0x39464d),rose,pale:glow(0xe4f0ff),violet:glow(0x7d89ef),monster:metal(0x41494f),monsterFace:metal(0x12161a)};
const gloves={astraHero:hero,fabric:metal(0x222736,.86,.05),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};

// ---- drone : rotors tournants, harnais lâché au largage
const drone={x:0,y:0,z:0,vz:0,vy:0,parti:false,angle:0};
// Le soldat pend au bout d'une élingue : le drone reste au-dessus du champ de la caméra, l'île et le héros sont dégagés.
const ELINGUE=5,elingue={g:null,cables:[]},pend=new T.Vector3(),penq=new T.Quaternion(),HAUT_Y=new T.Vector3(0,1,0);
function poserElingue(z,h){
 if(!elingue.g){elingue.g=new T.Group();elingue.g.name='Élingue de largage';const geo=new T.CylinderGeometry(.014,.014,1,8),m=new T.MeshStandardMaterial({color:0x2a2d33,roughness:.62,metalness:.55});for(const s of [-1,1]){const c=new T.Mesh(geo,m);c.userData.cote=s;elingue.g.add(c);elingue.cables.push(c);}z.group.add(elingue.g);}
 elingue.g.visible=!drone.parti;if(drone.parti)return;
 pend.set(0,-ELINGUE,0).applyQuaternion(penq.copy(z.group.quaternion).invert());if(h)h.position.copy(pend);
 for(const c of elingue.cables){const a=new T.Vector3(c.userData.cote*.40,.10,.06),b=pend.clone().add(new T.Vector3(c.userData.cote*.24,.66,.06)),d=a.clone().sub(b);c.position.copy(a).add(b).multiplyScalar(.5);c.scale.set(1,d.length(),1);c.quaternion.setFromUnitVectors(HAUT_Y,d.normalize());}
}
function vivreDrone(dt){
 const z=rendu?.zones.get('drone');if(!z)return 0;
 if(chute?.phase==='drone'){drone.x=chute.x;drone.y=chute.y+1.45+ELINGUE+Math.sin(temps*1.7)*.05;drone.z=chute.z;drone.vz=chute.vz;drone.vy=0;drone.parti=false;}
 else{drone.parti=true;drone.vz=Math.max(-46,drone.vz-7*dt);drone.vy=Math.min(9,drone.vy+3*dt);drone.z+=drone.vz*dt;drone.y+=drone.vy*dt;}
 const d=Math.hypot(drone.x-camera.position.x,drone.y-camera.position.y,drone.z-camera.position.z);z.group.visible=enVol()&&d<520;
 if(z.group.visible){z.group.position.set(drone.x,drone.y,drone.z);z.group.rotation.set(drone.parti?-.16:-.05,0,Math.sin(temps*1.1)*.02);drone.angle+=dt*(drone.parti?44:38);
 spinGoeland(z,drone.angle);
  const h=z.pieces.get('harnais');if(h)h.visible=!drone.parti;poserElingue(z,h);}
 return enVol()?clamp(1-d/170,0,1)*(drone.parti?.5:.34):0;
}

// ---- image
const lampe=new T.DirectionalLight(0xffa884,1.7),voute=new T.HemisphereLight(0xa890c8,0x40303a,.75);
function ambiance(p){
 lampe.target.position.set(Math.round(p.x*2)/2,p.elevation||0,Math.round(p.z*2)/2);lampe.position.copy(lampe.target.position).addScaledVector(SOLEIL,46);lampe.target.updateMatrixWorld();
 const o=enVol()?0:clamp((-22-p.z)/26,0,1);lampe.intensity=(enVol()?2.7:2.1)*(1-.62*o);voute.intensity=1.5+.9*o;
}
function vantaux(dt){ // les vantaux glissent dans les pylônes
 const P=rendu.zones.get('cote')?.pieces;if(!P||porte===porteVoulue&&vantaux.fait===porte)return;
 porte+=clamp(porteVoulue-porte,-dt*.28,dt*.28);vantaux.fait=porte;const k=porte*porte*(3-2*porte)*4.75;
 for(const [n,s] of [['vantail-g',-1],['vantail-d',1]]){const o=P.get(n);if(o){o.position.x=s*k;o.updateMatrixWorld(true);}}
}
function poserObstacles(){colliders=obstacles(etape>=2);game.replaceObstacles(colliders);colliders=game.obstacles;cameraColliders=colliders.map(b=>({...b,hx:b.hx+.14,hz:b.hz+.14}));}
function choisirVue(v){if(v==='third'&&!rig)return false;if(view!==v)resetCampaignHeroMotion(game);view=v;savePreferredView(v);return true;}
function tenue(){
 const n=game?.suitStats?.level??1;if(n===visuel)return;visuel=n;rig?.model.setLevel(n);weapon.userData.setLevel?.(n);bras?.setStage(n);
}
const PLAN={duree:3,glisse:1.7,x:-6.2,y:.9,z:8.6,vise:4.2},loin=new T.Vector3(),vise0=new T.Vector3(),regard=new T.Matrix4(),quat=new T.Quaternion();let plan=0;
function placerCamera(dt,vise){
 const p=game.player,vol=enVol(),modele=rig?.model,tiers=view==='third'&&!!modele,oeil=p.elevation+(vol?1.55:(bleu?1.71:1.61)-.53*visualStance(camera,p,game.time,{obstacles:game.obstacles,standing:bleu?1.71:1.61,drop:.53}));
 camera.position.set(p.x,oeil,p.z);camera.rotation.set(pitch,yaw,0,'YXZ');visee+=(Number(vise)-visee)*(1-Math.exp(-dt*13));
 const optique=weaponOptic(game.weapon),portrait=camera.aspect<1,base=(tiers?64:67)+(portrait?9:0)+(vol?clamp(-chute.vy/55,0,1)*11:0);camera.fov=optique&&!vol?base+(magnifiedFov(base,optique.magnification)-base)*visee:base;
 const near=vol?.3:.065;if(camera.near!==near)camera.near=near;
 if(tiers){
  const D=vol?4.1:3.1,a={x:p.x,y:oeil-.11,z:p.z},b={x:p.x+Math.sin(yaw)*D*Math.cos(pitch)+Math.cos(yaw)*(vol?.75:.5),y:oeil-Math.sin(pitch)*D,z:p.z+Math.cos(yaw)*D*Math.cos(pitch)-Math.sin(yaw)*(vol?.75:.5)};let u=1;
  if(!vol||chute.hauteur<12){if(!vol)cover.cameraEnd(b);b.y=Math.max(b.y,hauteurIle(b.x,b.z)+.3);for(const o of cameraColliders){if(Math.abs(o.x-p.x)>o.hx+5||Math.abs(o.z-p.z)>o.hz+5)continue;const t=shotIntersection(a,b,o);if(t!==null)u=Math.min(u,Math.max(0,t-.05));}}
  if(vol)resetShoulderBoom(camera);else u=smoothShoulderBoom(camera,u,game.time,a,{reduced:settings.reduceMotion});
  camera.position.set(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u);
 }else resetShoulderBoom(camera);
 // Ouverture : plan large de trois quarts sur le drone et le héros, qui glisse ensuite derrière lui, face à l'île.
 if(vol&&tiers&&!settings.reduceMotion){
  plan=clamp(plan+(chute.phase==='drone'&&chute.t<PLAN.duree?dt/.01:-dt/PLAN.glisse),0,1);
  if(plan>0){const w=plan*plan*(3-2*plan),large=camera.aspect<1?1.35:1;loin.set(p.x+PLAN.x*large,p.elevation+PLAN.y,p.z+PLAN.z*large);vise0.set(p.x,p.elevation+PLAN.vise,p.z);regard.lookAt(loin,vise0,HAUT_Y);camera.position.lerp(loin,w);camera.quaternion.slerp(quat.setFromRotationMatrix(regard),w);}
 }else plan=0;
 if(vol&&corps&&!tiers&&!settings.reduceMotion)camera.rotation.z+=corps.roll*.32;
 if(secousse>.0005){const t=temps*41,s=secousse*(settings.reduceMotion?.25:1);camera.position.x+=Math.sin(t*1.31)*s*.5;camera.position.y+=Math.sin(t*1.73+1)*s*.6;camera.rotation.z+=Math.sin(t*1.13+2)*s*.32;camera.rotation.x+=Math.sin(t*1.57)*s*.22;}
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const ads=flatSightPose(optique,visee);weapon.position.set(ads.x,ads.y,ads.z);weapon.rotation.set(0,ads.yaw,ads.roll);if(game&&!vol)MELEE_POSE.apply(weapon,game);weapon.visible=!tiers&&!vol;cover.show(tiers&&!vol);
}

// ---- largage et chute
const COMPTE=[[.4,'Le Shaheen est sur l’île. ORDRE nous a déjà vus.'],[3.6,'Je pose un repère sur la terrasse. Garde-le sous tes pieds.'],[7.0,'Tes réacteurs s’allument seuls sous cinquante mètres. Largage dans trois…']];
let compte=0,corps=null,auSol=0;const ecart={x:0,y:0,z:0};   // attitude du corps ; temps depuis l'atterrissage (0 = pas de largage en cours)
function preparerChute(){
 corps=creerCorps();auSol=0;
 chute=creerChute({sol:(x,z)=>Math.max(0,hauteurIle(x,z))});compte=0;dernierCompte=99;yaw=0;pitch=-.98;plan=1;secousse=0;document.body.classList.add('en-chute');writeHidden($('altimetre'),false);
 Object.assign(game.player,{x:chute.x,z:chute.z,elevation:chute.y,verticalSpeed:0,grounded:false,crouched:false});
}
function evenementsChute(){
 for(const e of chute.vider()){
  if(e.type==='chute'){alerter('LARGAGE',1.1,true);vibrer(120);secousse=.05;dire('Lâche tout ! Dirige-toi vers le carré.',4);}
  if(e.type==='detection'){alerter('SOL DÉTECTÉ · '+Math.round(chute.hauteur)+' M',.5);sons.bip(3);}
  if(e.type==='reacteurs'){alerter('RÉACTEURS',1.5,true);sons.coup('allumage',1.5);vibrer([260,40,420]);secousse=.17;}
  if(e.type==='pose')atterrir();
 }
}
function atterrir(){
  document.body.classList.remove('en-chute');writeHidden($('altimetre'),true);Object.assign(game.player,{x:chute.x,z:chute.z,elevation:hauteurIle(chute.x,chute.z),verticalSpeed:0,grounded:true,airJumps:0});
 game.planarVelocity.x=game.planarVelocity.z=0;secousse=.10;vibrer(160);pitch=clamp(pitch,-.12,.12);pas?.play('concrete',{destination:audio?.destination,speed:8,foot:0,landing:true});footfalls.reset();
 etape=0;noterIle(hero,0);auSol=1e-3;dire('Atterrissage confirmé. Je descends te rejoindre.',3.2);poserAuSol();
}
function poserAuSol(){ // dernière vérification : jamais posé dans un volume
 const p=game.player;for(let r=0;r<6;r+=.5)for(let a=0;a<6.28;a+=.52){const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(game.traversal.canWalk(x,z,.4)&&!colliders.some(o=>Math.abs(x-o.x)<o.hx+.38&&Math.abs(z-o.z)<o.hz+.38)){p.x=x;p.z=z;p.elevation=hauteurIle(x,z);return;}}
}
function volerChute(dt,mx,mz){
 const avant=chute.temps;chute.avancer(dt,mx,mz,yaw);evenementsChute();
 corps?.avancer(dt,{phase:chute.phase,t:chute.t,hauteur:chute.hauteur,vy:chute.vy,mx,mz});
 const p=game.player;if(enVol()){Object.assign(p,{x:chute.x,z:chute.z,elevation:chute.y,verticalSpeed:chute.vy,grounded:false});}
 if(chute.phase==='drone'){
  while(compte<COMPTE.length&&chute.t>=COMPTE[compte][0]){dire(!compte&&game.suitImposed?'Largage : jetpack obligatoire. Tu portes la tenue '+game.suitImposed+' d’AEGIS.':COMPTE[compte][1],3.1);compte++;}
  const r=Math.ceil(LARGAGE.duree-chute.t);if(r<=3&&r<dernierCompte&&r>0){dernierCompte=r;alerter(String(r),.85);sons.bip(1,880);}
  secousse+=(.006-secousse)*Math.min(1,dt*3);
 }else if(chute.phase==='chute')secousse+=((.004+.017*(chute.vy/55)**2)-secousse)*Math.min(1,dt*2.4);
 else if(chute.phase==='reacteurs')secousse+=((.018+.05*chute.poussee)-secousse)*Math.min(1,dt*4);
 if(chute.phase==='chute'&&avant<LARGAGE.duree+9&&chute.temps>=LARGAGE.duree+9)dire('Cinq cents mètres. Tu es dans l’axe.',3);
 writeText($('alt'),Math.round(chute.hauteur)+' m');writeText($('vit'),Math.round(Math.hypot(chute.vx,chute.vy,chute.vz)*3.6)+' km/h');$('altimetre').classList.toggle('proche',chute.hauteur<150);
}

// ---- partie
function patrouilles(){
 for(const [x,z,form] of PATROUILLES){
  game.activePortals=[{x,z,id:2500+game.spawned,openedAt:game.time}];game.toSpawn=1;game.spawnEnemy();const e=game.enemies.at(-1),y=hauteurIle(x,z);
  Object.assign(e,{x,z,elevation:y,homeHeight:y,grounded:true,verticalSpeed:0,form,ranged:true,aimHeight:1.28,radius:.53,hitRadius:.57,speed:2.55,elite:false,hp:140,maxHp:140,homeX:x,homeZ:z,awareness:'patrol',attackTimer:1.2,worldBounds:BORNES,worldCanWalk:game.traversal.canWalk});
  delete e.rotorHp;delete e.rotorDestroyed;preferCampaignPatrol(game,e);
 }
 game.toSpawn=0;game.activePortals=[];game.nextWave=Infinity;
}
function commencer(depuis=lireIle(hero)){footfalls.reset();pas?.pause();resetCampaignHeroMotion(game);
 for(const o of hostiles.values())o.removeFromParent();hostiles.clear();$('echec').open&&$('echec').close();
 game.mode='campaign';game.reset(hero);game.configureWeaponAccess({mode:'campaign',level:19});game.enableArmorShield?.();game.enableProjectedShields();
 Object.assign(game,{nextWave:Infinity,toSpawn:0,spawned:0,spawnTimer:Infinity,enemies:[],ordreTroopers:false,campaignArrivalPolicy:true,wave:5});
 etape=Math.max(0,depuis);porteVoulue=porte=etape>=2?1:0;vantaux.fait=null;vantaux(1e-4);corps=null;auSol=0;defenses.reset();game.player.worldBounds=BORNES;poserObstacles();chute=null;
 document.body.classList.remove('en-chute');writeHidden($('altimetre'),true);writeHidden($('alerte'),true);dire('');lacher();fx.reset?.();
 if(depuis<0){preparerChute();hud.setCompanionAvailable(false);}
 else{const d=ETAPES[etape].depart;Object.assign(game.player,{x:d.x,z:d.z,elevation:hauteurIle(d.x,d.z),verticalSpeed:0,grounded:true,crouched:false});yaw=d.yaw;pitch=0;hud.setCompanionAvailable(true);}
 patrouilles();weapon.userData.setVariant(game.weaponIndex);tenue();bras?.fit();running=true;paused=false;hud.setVisible(true);pause.setVisible(true);trajet=null;$('reticle').hidden=true;
}
function avancerEtape(n){
 etape=n;noterIle(hero,n);if(n===2){porteVoulue=1;poserObstacles();sons.coup('allumage',.28,.55);}
 dire(n===1?'Le relais de la porte est dans le blockhaus de gauche. Je te le marque.':'Relais coupé. La porte s’ouvre : fonce avant qu’ORDRE la referme !',5.5);vibrer(140);
}
const presRelais=()=>etape===1&&Math.hypot(game.player.x-RELAIS.x,game.player.z-RELAIS.z)<RELAIS.portee;
function agir(){
 if(!running||paused||quitte)return;if(enVol()){chute.larguer();return;}
 if(presRelais())avancerEtape(2);
}
/** La citadelle, avec les mêmes réglages ; `ile=0` évite de revenir ici. */
function suite(plus={}){const q=new URLSearchParams(params);for(const k of ['resume','autostart','avert','debug'])q.delete(k);for(const [k,v] of Object.entries({character:hero,ile:'0',...plus}))q.set(k,v);return './niveau19.html?'+q;}
function entrerCitadelle(){
 if(quitte)return;quitte=true;running=false;lacher();document.exitPointerLock?.();noterIle(hero,-1);saveM19Checkpoint(hero,{recon:true,front:true,rail:true});$('voile').classList.add('noir');sons.arreter();
 setTimeout(()=>location.assign(suite()),800);
}
function viser(){
 const f=new T.Vector3();camera.getWorldDirection(f);const from=camera.position.clone(),to=from.clone().addScaledVector(f,125);let t=1;
 for(const o of game.combatObstacleCandidates(from,to)){const h=shotIntersection(from,to,o);if(h!==null)t=Math.min(t,h);}
 const g=game.traversal.traceGround(from,to);if(g!==null)t=Math.min(t,g);
 for(const e of activeCampaignEnemies(game)){const h=traceEnemyHit(from,to,e);if(h)t=Math.min(t,h.t);}
 const c=game.campaignPropTarget?.(from,to,t);if(c)t=Math.min(t,c.t);
 const o=new T.Vector3();if(!(view==='third'&&readTpsMuzzle(T,rig?.model,game.nextDualHand,o))){const m=weapon.userData.flashFor?.(game.nextDualHand)||weapon.userData.flash;if(m)m.getWorldPosition(o);else o.copy(from).addScaledVector(f,.23);}
 const direction=from.lerp(to,t).sub(o);return {origin:o,direction:direction.dot(f)>.025?direction.normalize():f};
}
let usine;
const pivot=new T.Vector3();
function acteurs(dt,marche,sprint,tire){
 if(auSol&&corps&&!enVol()){corps.avancer(dt,{phase:'pose',bouge:marche||tire});if(corps.w<=0)corps=null;}
 tenue();const p=game.player,m=rig?.model;
 if(m){
  const vol=enVol();m.root.visible=view==='third';m.root.position.set(p.x,p.elevation,p.z);if(!vol)cover.place(m.root);m.root.rotation.order='YXZ';m.root.rotation.y=vol?yaw:cover.yaw(yaw);
  // Le corps bascule autour du bassin ; les poses viennent de hero-freefall-pose.js.
  const pi=corps?.pitch||0,ro=corps?.roll||0;m.root.rotation.x=pi;m.root.rotation.z=ro;
  if(pi||ro){pivot.set(0,1,0).applyEuler(m.root.rotation);m.root.position.x-=pivot.x;m.root.position.y+=1-pivot.y;m.root.position.z-=pivot.z;}
  if(vol)m.jetpackFX?.setStage(Math.max(3,visuel));
  if(m.weapon!==game.weaponIndex)m.setWeapon(game.weaponIndex);
  const visible=m.root.visible,reveal=visible&&!m.root.userData.pwPosePresented;m.root.userData.pwPosePresented=visible;
  const travel=campaignHeroMotion(game,{dt,ground:visible&&!vol,sprintHint:sprint,suppressed:!visible||vol});
  // Preserve the authored drop and landing, including their pelvis pivot.
  if(visible)m.animate(game.time||temps,vol?marche:travel.moving,0,0,Number(tire),dt,vol?{fall:corps,jetpack:false,jetpackStage:Math.max(3,visuel),aim:false}:{...heroFlightFlags(p),...travel,presentationSnap:travel.presentationSnap||reveal,...(corps?{fall:corps}:{}),firing:!!tire,bareHead:helmetRemoved(),...tpsAimFrame(T,{camera,enabled:true,aiming:visee>.2||tire,game,enemies:activeCampaignEnemies(game)})});
 }
 const vus=new Set();
 for(const e of visibleCampaignEnemies(game)){vus.add(e.id);let o=hostiles.get(e.id);if(!o){o=usine.create(e.elite,e.ranged,e.form);scene.add(o);hostiles.set(e.id,o);}
  o.visible=Math.hypot(p.x-e.x,p.z-e.z)<75;o.position.set(e.x,e.elevation,e.z);o.rotation.y=e.yaw||0;if(o.visible){o.userData.animate?.(game.time,e.phase,true,e,game.time);ruines?.mark(e,o,dt);}}
 for(const [id,o] of hostiles)if(!vus.has(id)){
  // Abattu : il bascule et tombe sous nos yeux. Retiré sans combat (point de reprise) : il quitte simplement la scène.
  if(abattus.delete(id))ruines?.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});else o.removeFromParent();
  hostiles.delete(id);}
 ruines?.update(dt);
}
const abattus=new Set();
function evenements(){
 for(const e of game.drainEvents()){
  if(e.type==='kill')abattus.add(e.id);
  fx.event(e);armor.handle(e);
  if(audio?.state==='running'){if(e.type==='shot'&&!e.hostile)playLaserShot(audio,e,e.power||1,game.weapon.id);else playEnemyEvent(audio,e,{game,yaw});}
  if(e.type==='over'){running=false;document.exitPointerLock?.();lacher();sons.arreter();showMissionResult({kind:'failure',mission:'ile',characterId:hero,title:'Hors de combat',description:'Reprends l’assaut au dernier point de contrôle.',actions:[{label:'Reprendre au dernier checkpoint',action:()=>{son();commencer();},primary:true},{label:'Retour aux chapitres',action:()=>location.assign('./index.html?screen=chapters'),back:true}]});return;}
 }
}
function tick(dt,fluide){
 temps+=dt;const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),t=touch.state;
 if(hud.isOpen){lacher();return;}if(c.pause){pause.show();return;}
 yaw-=((c.lookX||0)*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD)*sens;pitch=clamp(pitch-((c.lookY||0)*1.35*dt+(t.lookDY||0)*TOUCH_LOOK_PITCH)*sens,enVol()?-1.5:-1.29,1.25);t.lookDX=t.lookDY=0;
 if(!enVol())yaw=meleeCameraYaw(game,yaw,dt);
 const x=clamp((c.moveX||0)+t.x,-1,1),z=clamp((c.moveZ||0)+t.z,-1,1),p=game.player;let vise=false,sprint=false,tire=false;
 if(enVol()){
  footfalls.reset();
  if(jumpEdge||c.jumpPressed||c.interact)chute.larguer();jumpEdge=crouch=melee=charge=false;volerChute(dt,x,z);if(enVol()&&chute.hauteur<260)gardes.afterStep();
 }else{
  if(c.interact){if(helmetRemoved()&&!presRelais())hud.helmet?.toggle();else agir();}if(c.reload)game.reload();if(c.next)game.cycleWeapon();
  vise=!!(aimHeld||c.aim||t.aim);sprint=!vise&&!!(c.sprint||t.sprint||touchSprint);const saut=jumpEdge||c.jump||t.jump;
  const S=fluide.slices(dt);for(let i=0;i<S.count;i++){const h=S.dt??dt/S.count,cm=cover.step(p,colliders,{dt:h,x,z,yaw,allow:view==='third'&&!!rig,jump:saut,aim:vise||held||c.fire||t.fire});if(cm?.newYaw!=null)yaw=cm.newYaw;
   game.step(h,{x,z,yaw,moveYaw:c.moveYaw??yaw,coverMove:cm,sprint:!cm&&sprint,jump:saut,jumpPressed:i===0&&(jumpEdge||c.jumpPressed),crouchToggle:i===0&&(crouch||c.crouchToggle),gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:t.x!==0||t.z!==0});}
  jumpEdge=crouch=false;secousse*=Math.exp(-dt*7);
  const contact=footfalls.step(dt,p,{active:audio?.state==='running'});if(contact)pas?.play(solIle(p.x,p.z),{destination:audio.destination,crouched:contact.crouched,speed:contact.speed,foot:contact.foot,landing:contact.kind==='landing'});
 }
 placerCamera(dt,vise);
 if(!enVol()){
  if(melee||c.melee)game.melee(viser().direction);if(charge||c.charge){const a=viser();game.throwCharge(a.origin,a.direction);}melee=charge=false;
  tire=fire.requested(held||t.fire||c.fire,game.weapon,game.time);const n=game.ammo[game.weaponIndex];if(tire||game.charge){const a=viser();game.trigger(tire,dt,a.origin,a.direction);}else{game.triggerHeld=false;game.semiPending=false;}if(game.ammo[game.weaponIndex]<n)fire.consume();
 }
 evenements();if(!running)return;
 if(weapon.userData.index!==game.weaponIndex){weapon.userData.setVariant(game.weaponIndex);bras?.fit();}
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0});
 weapon.userData.setFlash?.(true,game.time);weapon.userData.animateHands?.(Number(tire),tire?.34:.18,game.reloadRemaining>0?.8:0,dt);
 acteurs(dt,Math.abs(x)+Math.abs(z)>.17,sprint,tire);
 defenses.update(game,{secured:s=>s<etape});fx.update(game,dt,camera);armor.update(game,dt);
 // réacteurs, vent, drone
 const vol=enVol(),pousse=vol?chute.poussee:0,vit=vol?Math.max(0,-chute.vy):0;
 reacteurs.suivre(dt,{poussee:pousse,hauteur:vol?chute.hauteur:0,corps:{x:p.x,y:p.elevation,z:p.z,cap:yaw},sol:hauteurIle(p.x,p.z),casque:view!=='third',tuyeres:view==='third'?rig?.model.jetpackFX?.sorties?.():null});const rot=vivreDrone(dt);sons.suivre({vitesse:vit,poussee:pousse,drone:rot});
 air.suivre(dt,{camera,vitesse:vit,altitude:camera.position.y});
 // Cara / Gaby ne suit pas la chute (elle parle par radio) : elle descend après l'atterrissage et se cale à sa place.
 const la=!vol&&(!auSol||auSol>=ARRIVEE.attente),R=companion.root.position;R.x-=ecart.x;R.y-=ecart.y;R.z-=ecart.z;ecart.x=ecart.y=ecart.z=0;
 companion.update(dt,{game,camera,active:la&&!(auSol&&auSol<ARRIVEE.attente+ARRIVEE.duree),escort:true,assistance:true,torchEnabled:false,tracked:false,reloadGun:view==='third'?rig?.model.gun:weapon,audioContext:audio,sound:settings.sound!==false});
 if(!la)companion.root.visible=false;
 else if(auSol){const e=ecartArrivee(auSol,yaw);Object.assign(ecart,e);R.x+=e.x;R.y+=e.y;R.z+=e.z;}
 if(auSol&&!vol){const avant=auSol;auSol+=dt;if(avant<ARRIVEE.attente+ARRIVEE.duree&&auSol>=ARRIVEE.attente+ARRIVEE.duree){hud.setCompanionAvailable(true);dire('Je suis là. La batterie côtière tient la montée : reste à couvert.',5);auSol=0;}}
 vantaux(dt);
 // étapes, repère de Cara / Gaby
 if(!vol){if(etape===0&&p.z<ETAPES[0].but.z+7&&Math.abs(p.x)<22)avancerEtape(1);if(etape===2&&porte>.55&&p.z<-124.2)return void entrerCitadelle();}
 const e=ETAPES[etape],b=vol?{x:LARGAGE.zone.x,z:LARGAGE.zone.z,y:hauteurIle(LARGAGE.zone.x,LARGAGE.zone.z)+.6,label:'Zone d’atterrissage',proche:0}:{...e.but,y:hauteurIle(e.but.x,e.but.z)+1.5};
 if(repere.suivre(camera,b,{x:p.x,y:p.elevation+1.2,z:p.z})&&!vol)vibrer(60);
 $('reticle').hidden=vol||visee>.5;
 if(sousTitre&&temps>sousTitre){dire('');sousTitre=0;}if(alerte&&temps>alerte){alerte=0;writeHidden($('alerte'),true);}
 hud.setContext(vol?chute.phase==='drone'&&chute.t>2.2?'Se détacher':'':presRelais()?'Couper le relais de la porte':'');
 hud.setObjective(vol?{label:'LARGAGE',detail:chute.phase==='drone'?'Le drone approche de l’île':'Dirige ta chute vers le carré de '+nom}:{label:e.titre,detail:e.texte});hud.update(game);
}

let profile=null;
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
const charger=(v,t)=>{const bar=$('load-bar');if(!/pas pu se charger/i.test(t))bar.value=Math.max(bar.value,v);writeText($('load-text'),t);};
let renderInterrupted=false;
function interruptIsland(error){
 if(renderInterrupted||quitte)return;renderInterrupted=true;running=false;paused=true;
 lacher();footfalls.reset();pas?.pause();audio?.suspend?.();hud?.setVisible(false);console.error(error);
 const retry=new URL(location.href);if(lireIle(hero)>=0)retry.searchParams.set('resume','1');
 showMissionInterruption({mission:'ile',characterId:hero,error,checkpoint:lireIle(hero)>=0,description:'Le rendu de l’île a été interrompu. La sauvegarde de campagne reste intacte.',onReload:()=>location.replace(retry.href),onHome:()=>location.assign('./index.html?screen=chapters'),homeLabel:'Retour aux chapitres'});
}
async function boot(){
 document.documentElement.dataset.universe=bleu?'blue':'pink';
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,true),preferWebGL:true};
 const mobile=!!(profile.phone||profile.tablet),low=mobile||profile.headset||['low','performance'].includes(profile.artQuality),compact=low||profile.economy===true;
 const fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=fluide.renderer;const canvas=fluide.canvas||$('world');canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();interruptIsland(Error('Contexte WebGL perdu'));});renderer.onDeviceLost=()=>interruptIsland(Error('Périphérique graphique perdu'));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(67,innerWidth/innerHeight,.065,5200);camera.rotation.order='YXZ';scene.add(camera);scene.background=new T.Color(0x2a2036);scene.fog=new T.FogExp2(0x4a3247,.00066);addEventListener('resize',resize);resize();
 lampe.castShadow=true;lampe.shadow.mapSize.setScalar(compact?1024:2048);Object.assign(lampe.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:90});lampe.shadow.bias=-.0004;lampe.shadow.normalBias=.03;scene.add(lampe,lampe.target,voute);
 const racine=new T.Group();racine.name='Île / décor Blender';scene.add(racine);rendu=createM18Rendu(T,racine,{compact,dossier:'m19-ile',renderer,niveaux:compact});rendu.reste.setRGB(.46,.40,.50);
 charger(.08,'L’île…');await Promise.all([rendu.zone('ile').then(()=>charger(.3,'La côte…')),rendu.zone('cote').then(()=>charger(.55,'Le drone…')),loadGoelandFlight(T,rendu),rendu.poserCiel(scene,{fichier:'ciel',intensite:1}),creerMer(T,scene,{compact}).then(m=>mer=m)]);
 const z=rendu.zones.get('cote');scene.environment=z.env;scene.environmentIntensity=z.KE;
 air=creerAir(T,scene,{compact});reacteurs=creerReacteurs(T,scene,{teinte:bleu?0x7fc4ff:0xffa0c8,compact});sons=creerSonsChute(()=>settings.sound!==false?audio:null);repere=creerRepere({nom,couleur:bleu?'#80c2ff':'#ff8fc0'});
 charger(.62,'Équipement…');
 const creerArme=()=>buildGun({mats,gloves,sleeve:true,makeFlash:()=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;return f;}}),textures=n=>compact?createRefugeHeroTextureLoader(T,n):undefined;
 weapon=creerArme();bras=dressRebuiltFPSArms(T,weapon,characterForId(hero),{loadHeroTexture:textures(640)});camera.add(weapon);attachViewmodelLight(camera,{rim:accent});
 companion=createCampaignPlayerCompanion(T,scene,hero);fx=createCampaignCombatEffects(T,scene,hero,{low});usine=createEnemyFactory(mats,{detail:low?'low':'high'});
 game=new ArenaGame(obstacles(false),Math.random,creerTraversee(),hero);game.mode='campaign';game.reset(hero);
 const notice=(m,s)=>dire(m,s,'');defenses=createM01Defenses(T,scene,{notice,nets:DEFENSES});
 gardes=mountCampaignGuards(T,scene,game,{level:19,characterId:hero,stage:()=>ETAPES[etape].id,stages:ETAPES,low,stations:GARDES,canAct:()=>running&&!paused&&!enVol(),notice});defenses.lier(game);
 charger(.74,'Soldats d’ORDRE…');await gardes.ready;
 ruines=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:compact?4:7});
 armor=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>weapon,getLeftController:()=>null,canControl:()=>running&&!paused&&!enVol(),low,accent,listener:()=>game.player,audio:()=>settings.sound!==false&&audio?.state==='running'?audio:null,haptic:()=>{}});
 const lampes=createLightBudget(T,scene,{ignorer:[racine]});
 const action=(k,v)=>{if(k==='sprint'){touchSprint=!!v;return;}if(!running||paused)return;if(k==='interact')agir();else if(enVol())return;else if(k==='reload')game.reload();else if(k==='next')game.cycleWeapon();else if(k==='crouch')crouch=true;else if(k==='melee')melee=true;else if(k==='charge')charge=true;};
 hud=mountCombatHud({characterId:hero,aimView:()=>({camera,view,active:running&&!paused&&!enVol()}),onAction:action});
 pause=createPauseMenu({title:'19 — Débrancher un dieu',canOpen:()=>running&&!quitte,view:{getView:()=>view,onSelect:choisirVue,canChange:n=>n==='fps'||!!rig},
  onPause(){paused=true;footfalls.reset();pas?.pause();lacher();audio?.suspend?.();},onResume(){paused=false;audio?.resume?.().catch(()=>{});},onRestart(){pause.hide(false);noterIle(hero,-1);commencer(-1);},onCheckpoint(){commencer();},
  onHome:()=>location.assign('./index.html?screen=chapters'),onVR:()=>{location.assign(suite({vr:'1'}));}});
 pause.setVisible(false);hud.setVisible(false);
 touch=createPinkWarsTouch(canvas,{onFire(v){son();held=v&&!enVol();if(held)fire.press(game.time);},onJump:()=>{jumpEdge=true;},onInteract:agir,onNext:()=>action('next'),onReload:()=>action('reload'),onCrouch:()=>action('crouch'),onPause:()=>pause.show(),swipeLook:true,
  onAimView:a=>{const v=a==='enter'?'fps':'third';return view!==v&&choisirVue(v);}});
 clavier(canvas,action);
 charger(.84,'Préparation de l’image…');
 await installPinkWarsSoldier(T,scene,hero,mats,{loadHeroTexture:textures(512)}).then(v=>{rig=v;v.model.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});v.model.root.visible=false;}).catch(()=>{view='fps';});
 // Tout ce qui apparaîtra (flammes, nuages, poussière, ennemis) est compilé avant le départ : aucun à-coup à l'allumage.
 camera.position.set(0,60,60);camera.lookAt(0,20,-60);reacteurs.groupe.visible=reacteurs.poussiere.visible=true;lampes.tenir();
 await rendu.prechauffer({renderer,scene,camera});await fluide.prewarm(scene,camera).catch(()=>{});renderer.render(scene,camera);reacteurs.groupe.visible=reacteurs.poussiere.visible=false;
 const frame=now=>{if(renderInterrupted)return;requestAnimationFrame(frame);try{
  const dt=fluide.tick(now)||1/60;if(document.hidden||frame.fige||!running&&!quitte||paused)return;
  if(running)tick(dt,fluide);dessiner();}catch(e){interruptIsland(e);}};
 const dessiner=()=>{
  const p=game.player,vol=enVol(),haut=camera.position.y;ambiance(p);mer.suivre(temps,camera.position.x,camera.position.z);
  rendu.zones.get('ile').group.visible=true;if(compact)rendu.eloigner(camera.position,{pres:vol?60:11,loin:vol?160:38});
  lampe.castShadow=!vol||chute.hauteur<40;scene.fog.density=vol?.00066-.00030*clamp((haut-90)/300,0,1):.00066+.0004*clamp(1-(haut-12)/60,0,1);lampes.tenir();renderer.render(scene,camera);};
 charger(1,'Prêt');$('partir').hidden=false;const d=params.get('resume')==='0'?-1:lireIle(hero);if(d>=0)writeText($('partir'),'Reprendre l’assaut');
 $('partir').onclick=()=>{son();$('load').hidden=true;document.body.classList.add('en-jeu');commencer(d);};$('reprendre').onclick=()=>{son();commencer();};
 if(params.get('autostart')==='1')$('partir').click();else $('partir').focus({preventScroll:true});requestAnimationFrame(frame);
 if(params.has('debug'))window.__ILE={photo:()=>renderer.render(scene,camera),get camera(){return camera;},get corps(){return corps;},get compagne(){return companion.root;},get game(){return game;},get chute(){return chute;},gardes,defenses,scene,rendu,get rig(){return rig;},etat:()=>({running,paused,etape,phase:chute?.phase,view,porte,x:game.player.x,z:game.player.z,y:game.player.elevation,hp:game.player.hp,sons:sons.charges(),info:{...renderer.info.render}}),
  figer(v=true){frame.fige=v;},avancer(n=1,dt=1/30){for(let i=0;i<n;i++)if(running)tick(dt,fluide);},dessiner,tp(x,z,a=yaw,b=0){Object.assign(game.player,{x,z,elevation:hauteurIle(x,z),grounded:true,verticalSpeed:0});yaw=a;pitch=b;},vise(a,b){yaw=a;pitch=b;},vue:choisirVue,agir,commencer,
  voir(o,v){hud.setVisible(false);weapon.visible=false;camera.near=.3;camera.position.set(...o);camera.lookAt(...v);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);dessiner();}};
}
function clavier(canvas,action){
 document.addEventListener('keydown',e=>{
  if(!running||paused||e.target?.matches?.('button,input,textarea,select'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat){const k={KeyF:'interact',KeyC:'crouch',KeyR:'reload',KeyE:'next',KeyX:'melee',KeyB:'charge'}[e.code];if(k)action(k);else if(e.code==='KeyV')choisirVue(view==='fps'?'third':'fps');else if(e.code==='Space'||e.code==='KeyJ')jumpEdge=true;}keys.add(e.code);});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',lacher);
 canvas.addEventListener('pointerdown',e=>{if(!running||paused||e.pointerType!=='mouse')return;son();if(e.button===2){aimHeld=true;return;}if(e.button!==0)return;if(document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}return;}if(!enVol()){held=true;fire.press(game.time);}});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('pointerup',e=>{if(e.button===2)aimHeld=false;else if(e.button===0)held=false;});
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas){held=aimHeld=false;keys.clear();}});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused){yaw-=e.movementX*.00235*sens;pitch=clamp(pitch-e.movementY*.00235*sens,enVol()?-1.5:-1.29,1.25);}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){lacher();if(running&&!paused&&!quitte)pause.show();audio?.suspend?.();}});
}
boot().catch(interruptIsland);
