// Sortie libre, à pied : descendre du Shaheen ou du T-01 rend le jeu habituel. Moteur, HUD, commandes, visée, couvert, armes et
// animations sont les modules communs des niveaux (docs/REGLE_NIVEAUX.md) ; ce fichier ne fait que les brancher sur la vallée.
// Une seule instance pour les deux engins : elle appartient à sortie-monde.js, l'engin garé prête son sol et sa personne.
import {ArenaGame} from './game-logic.js';
import {applySuitLoadout} from './nano-forge.js';
import {missionWeaponSlots} from './hideout-state.js';
import {applyValleyCustody} from './vallee-custody.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createPinkWarsTouch} from './level2-input.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {createPlayerCover} from './player-cover.js';
import {createFireBuffer} from './fire-input.js';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {createSurfaceSteps} from './surface-steps.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {meleeCameraYaw} from './melee-camera.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion} from './campaign-hero-motion.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js';
import {shotIntersection} from './world-collision.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {arrowGuidance} from './objective-arrow.js';
import {helmetRemoved} from './helmet-state.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {creerMarche,corpsEngin} from './sortie-marche.js?v=2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),NOMS={chasse:'Shaheen C',shaheen:'Shaheen',t01:'T-01'};
export const ZONE_HANGAR='hangar AEGIS, armes rangées',ZONE_CIVILE='tenue civile, sans arme';
/**
 * @param o hero, renderer, canvas, scene, compact, reglages, audio()
 */
export function creerPiedSortie(T,o){
 const {hero,scene,canvas,compact}=o,bleu=hero==='lylu',reglages=o.reglages||{},sens=Number(reglages.sensitivity)||1,accent=bleu?0x80baff:0xef91b4;
 const camera=new T.PerspectiveCamera(67,innerWidth/innerHeight,.06,6000);camera.rotation.order='YXZ';camera.name='Sortie · à pied';scene.add(camera);
 const boite=document.createElement('div');boite.id='sortie-pied';boite.className='sortie-ui';document.body.append(boite);const mire=document.createElement('i');mire.className='sortie-mire';mire.setAttribute('aria-hidden','true');boite.append(mire);
 for(const f of ['mobile-controls-v7.css?v=3.76.0','fracture.css?v=3.76.0'])if(!document.querySelector('link[href*="'+f.split('?')[0]+'"]')){const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('./'+f,import.meta.url).href;document.head.append(l);}
 const fire=createFireBuffer(),cover=createPlayerCover(),footfalls=createFootfallCadence(),siens=new Set(document.body.children);
 let lieu=null,game=null,vueHud=null,armes=null,armeEnCours=null,actif=false,pause=false,tenue='civil',yaw=0,pitch=0,view=readPreferredView(),visee=0,temps=0,pas=null,ctx=null,visuel=0;
 let held=false,aimHeld=false,jumpEdge=false,crouch=false,melee=false,charge=false,touchSprint=false,interact=false,next=false,obstacles=[],bouge=0;
 const civil=()=>tenue==='civil',calme=()=>civil()?ZONE_CIVILE:lieu?.abrite()?ZONE_HANGAR:'',vif=()=>actif&&!pause;
 const hud=mountCombatHud({characterId:hero,parent:boite,aimView:()=>({camera,view,active:vif()&&!calme()}),onAction:(k,v)=>action(k,v)});hud.setVisible(false);
 const touch=createPinkWarsTouch(canvas,{swipeLook:true,lookSurface:document,canStartLook:e=>vif()&&!hud.isOpen&&!e.target?.closest?.('button,a,input,select,textarea,dialog,[role="button"],#m02-move'),
  onFire(v){held=v;if(v&&game)fire.press(game.time);},onJump:()=>{jumpEdge=true;},onInteract:()=>action('interact'),onNext:()=>action('next'),onReload:()=>action('reload'),onCrouch:()=>action('crouch'),onPause:()=>lieu?.pause(),
  onView:()=>choisirVue(view==='fps'?'third':'fps'),onAimView:a=>{const v=a==='enter'?'fps':'third';return view!==v&&choisirVue(v);}});
 // Les modules communs posent leurs boutons (stick, couvert, casque) dans la page : la sortie masque tout ce qui n'est pas à elle.
 const ranger=()=>{for(const n of [...document.body.children])if(!siens.has(n)&&n!==boite&&/^(DIV|BUTTON|SECTION)$/.test(n.tagName)&&(n.id==='m02-touch-controls'||/^pw-/.test(n.className))){n.classList.add('sortie-ui','sortie-pied');siens.add(n);}
  for(const n of siens)if(n.classList.contains('sortie-pied'))n.classList.toggle('sortie-ui',actif);};
 boite.hidden=true;ranger();
 const compagnon=createCampaignPlayerCompanion(T,scene,hero);
 function action(k,v){
  if(k==='sprint'){touchSprint=!!v;return;}if(!vif())return;
  if(k==='interact')interact=true;else if(k==='crouch')crouch=true;
  else if(calme())return;
  else if(k==='reload')game.reload();else if(k==='next')next=true;else if(k==='melee')melee=true;else if(k==='charge')charge=true;
 }
 function choisirVue(v){view=v==='third'?'third':'fps';savePreferredView(view);return true;}
 function lacher(){fire.reset();touch.reset();held=aimHeld=jumpEdge=crouch=melee=charge=touchSprint=interact=next=false;armes?.verrou.clear();}
 function regarder(dx,dy){yaw-=dx;pitch=clamp(pitch-dy,-1.29,1.25);}
 function son(){if(reglages.sound===false)return null;ctx=o.audio?.()||null;if(ctx&&!pas){pas=createSurfaceSteps(ctx);void pas.load();void armes?.sons(ctx);}return ctx?.state==='running'?ctx:null;}
 // ---- équipement : l'arme, ses effets et les bras ne sont chargés qu'avec une tenue de combat
 async function preparer(t){
  if(t==='civil'||armes)return;
  armeEnCours??=import('./sortie-pied-armes.js?v=1').then(m=>m.creerArmesPied(T,{hero,scene,camera,renderer:o.renderer,compact,accent,getGame:()=>game,getModel:()=>civil()?null:lieu?.personne()?.model,vue:()=>view,actif:()=>vif()&&!calme(),audio:son})).then(a=>{armes=a;a.niveau(Number(t));if(ctx)void a.sons(ctx);return a;}).finally(()=>{armeEnCours=null;});
  await armeEnCours;
 }
 /** Même état que dans le refuge : tenue portée, armes choisies à l'armurerie, santé et bouclier. Rien n'est enregistré d'ici. */
 function equiper(j){
  tenue=j.tenue;game=new ArenaGame([],Math.random,lieu.marche,hero);game.mode='campaign';game.inHideout=true;game.reset(hero);
  Object.assign(game,{nextWave:Infinity,toSpawn:0,spawnTimer:Infinity,enemies:[],campaignArrivalPolicy:true});
  if(civil()){vueHud=applyValleyCustody(game,{suit:null,weapon:null,sphere:true,health:j.sante??100,shield:0});return;}
  game.configureWeaponAccess({mode:'campaign',level:j.niveau||1});game.nano.profile.equippedSuit=tenue;game.nano.profile.suitStage=Math.max(tenue,game.nano.profile.suitStage||1);applySuitLoadout(game);
  game.nano.storage=game.nano.salvageStorage=null;game.maintenanceUse=null;
  for(const i of j.armes||[])game.ownedWeapons.add(i);
  game.setCarriedWeapons(missionWeaponSlots(hero,j.armes,i=>game.ownedWeapons.has(i)&&game.isWeaponAvailable(i)));
  game.weaponIndex=game.carriedWeapons.includes(j.arme)?j.arme:game.carriedWeapons[0];
  // Dehors, on n'est plus au refuge : grappin, bras à énergie et changement d'arme de la tenue fonctionnent.
  game.inHideout=false;game.grappleEnabled=tenue>=4;game.arcEnabled=tenue>=6;game.enableArmorShield?.();game.enableProjectedShields?.();
  game.player.hp=j.sante??100;if(game.shieldCapacity>0)game.player.shield=clamp(j.bouclier??game.shieldCapacity,0,game.shieldCapacity);vueHud=game;armes?.niveau(tenue);
 }
 const poserJoueur=(q,a)=>{Object.assign(game.player,{x:q.x,z:q.z,elevation:q.y??lieu.terrain.solRoulant(q.x,q.z),verticalSpeed:0,grounded:true,crouched:false,sliding:false,mantle:null});if(Number.isFinite(a))yaw=a;Object.assign(game.planarVelocity,{x:0,z:0});};
 function placerObstacles(){const e=lieu.engin(),b=obstacles[0];if(b&&b.x===e.x&&b.z===e.z&&b.collisionYaw===e.yaw)return;game.replaceObstacles([corpsEngin(lieu.kind,e)]);obstacles=game.obstacles;}
 function placerCamera(dt,vise){
  const p=game.player,q=lieu.personne(),tiers=view==='third'&&!!q,haut=civil()?(q?.faceHeight||1.67):bleu?1.71:1.61,oeil=p.elevation+haut-.53*visualStance(camera,p,game.time,{obstacles,standing:haut,drop:.53}),portrait=camera.aspect<1;
  if(!tiers)resetShoulderBoom(camera);
  camera.position.set(p.x,oeil,p.z);camera.rotation.set(pitch,yaw,0,'YXZ');visee+=(Number(vise)-visee)*(1-Math.exp(-dt*13));
  const base=(tiers?64:67)+(portrait?9:0);camera.fov=armes?armes.champ(base,visee):base;
  if(tiers){
   const D=3.1,a={x:p.x,y:oeil-.11,z:p.z},b={x:p.x+Math.sin(yaw)*D*Math.cos(pitch)+Math.cos(yaw)*.5,y:oeil-Math.sin(pitch)*D,z:p.z+Math.cos(yaw)*D*Math.cos(pitch)-Math.sin(yaw)*.5};
   cover.cameraEnd(b);b.y=Math.max(b.y,lieu.terrain.solTerrain(b.x,b.z)+.28);let u=1;const t=lieu.marche.traceGround(a,b);if(t!==null)u=Math.max(.08,t-.07);
   for(const x of obstacles){const h=shotIntersection(a,b,{...x,hx:x.hx+.12,hz:x.hz+.12});if(h!==null)u=Math.min(u,Math.max(0,h-.05));}
   u=smoothShoulderBoom(camera,u,game.time,a,{reduced:reglages.reduceMotion});camera.position.set(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u);
   camera.userData.fpsMotion?.driver.reset();
  }else if(!reglages.reduceMotion)applyFPSCameraMotion(camera,game,{yaw,active:vif()});
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);armes?.placer(!tiers&&!calme(),visee);cover.show(tiers&&!calme());
 }
 const f=new T.Vector3(),de=new T.Vector3(),vers=new T.Vector3();
 function viser(){
  camera.getWorldDirection(f);de.copy(camera.position);vers.copy(de).addScaledVector(f,150);let t=1;
  for(const x of game.combatObstacleCandidates(de,vers)){const h=shotIntersection(de,vers,x);if(h!==null)t=Math.min(t,h);}const g=lieu.marche.traceGround(de,vers);if(g!==null)t=Math.min(t,g);
  const origin=new T.Vector3();if(!(view==='third'&&readTpsMuzzle(T,lieu.personne()?.model,game.nextDualHand,origin)))armes.bouche(origin,f);
  const direction=de.lerp(vers,t).sub(origin);return {origin,direction:direction.dot(f)>.025?direction.normalize():f.clone()};
 }
 function heros(dt,sprint,tire){
  const q=lieu.personne();if(!q)return;const p=game.player,range=!!calme(),visible=view==='third',sol=(x,z,y)=>game.footGroundHeight(x,z,y);
  if(!q.armor){const v=Math.hypot(game.planarVelocity.x,game.planarVelocity.z);q.update(game.time,dt,{position:p,yaw,velocity:game.playerVelocity,ground:sol,speed:v,moving:v>.1,sprint,crouched:p.crouched,station:null,visible,followCampaign:false});return;}
  const m=q.model;if(visuel!==tenue){visuel=tenue;m.setLevel(tenue);}m.root.visible=visible;m.root.position.set(p.x,p.elevation,p.z);cover.place(m.root);m.root.rotation.set(0,cover.yaw(yaw),0);
  if(m.weapon!==game.weaponIndex)m.setWeapon(game.weaponIndex);
  const reveal=visible&&!m.root.userData.pwPosePresented;m.root.userData.pwPosePresented=visible;const travel=campaignHeroMotion(game,{dt,ground:visible,sprintHint:sprint,suppressed:!visible});
  if(visible)m.animate(game.time,travel.moving,0,0,Number(tire),dt,{...heroFlightFlags(p),...travel,presentationSnap:travel.presentationSnap||reveal,firing:!!tire,bareHead:helmetRemoved(),...(range?{unarmed:true}:{}),...tpsAimFrame(T,{camera,enabled:true,aiming:!range&&(visee>.2||tire),game,enemies:[]})});
 }
 /**
  * Une image à pied. `c` : manette et clavier déjà lus par l'engin. `guide(dt,stick)` : montée à bord assistée, l'engin tient la position.
  * Rend `true` quand la personne demande l'action affichée.
  */
 function image(dt,c,{contexte='',guide=null,lieuNom='',texte=''}={}){
  if(!vif())return false;temps+=dt;const p=game.player,t=touch.state,e=lieu.engin();placerObstacles();ranger();
  if(hud.isOpen){lacher();heros(dt,false,false);placerCamera(dt,false);hud.update(vueHud,{calme:calme()});return false;}
  regarder(((c.lookX||0)*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD)*sens,((c.lookY||0)*1.35*dt+(t.lookDY||0)*TOUCH_LOOK_PITCH)*sens);t.lookDX=t.lookDY=0;yaw=meleeCameraYaw(game,yaw,dt);
  const x=clamp((c.moveX||0)+t.x,-1,1),z=clamp((c.moveZ||0)+t.z,-1,1),repos=!!calme();
  if(c.interact)interact=true;const veut=interact;interact=false;
  if(c.reload)action('reload');if(c.next)action('next');if(c.melee)action('melee');if(c.charge)action('charge');
  if(next){next=false;game.cycleWeapon();}
  const vise=!repos&&!!(aimHeld||c.aim||t.aim),sprint=!vise&&!!(c.sprint||t.sprint||touchSprint),saut=jumpEdge||c.jump||t.jump;let tire=false;
  const pose=guide?.(dt,{x,z});if(!actif)return false;
  if(pose){ // l'engin conduit la personne jusqu'à sa porte : le moteur suit, l'animation est celle de la marche
   const vx=(pose.x-p.x)/Math.max(dt,.001),vz=(pose.z-p.z)/Math.max(dt,.001);Object.assign(p,{x:pose.x,z:pose.z,elevation:pose.y,grounded:true,verticalSpeed:0,crouched:false});yaw=pose.yaw;pitch*=Math.exp(-dt*4);
   game.time+=dt;game.playerVelocity={x:vx,y:0,z:vz};Object.assign(game.planarVelocity,{x:vx,z:vz});
  }else{
   const n=Math.max(1,Math.min(4,Math.ceil(dt/.034))),h=dt/n;
   for(let i=0;i<n;i++){
    const cm=cover.step(p,obstacles,{dt:h,x,z,yaw,allow:view==='third'&&!repos&&!!lieu.personne(),jump:!!saut,aim:vise||held||c.fire||t.fire,radius:.29,clear:(a,b)=>lieu.libre(a,b)});if(cm?.newYaw!=null)yaw=cm.newYaw;
    game.step(h,{x,z,yaw,moveYaw:c.moveYaw??yaw,coverMove:cm,sprint:!cm&&sprint,jump:!!saut,jumpPressed:i===0&&(jumpEdge||c.jumpPressed),crouchToggle:i===0&&(crouch||c.crouchToggle),gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:t.x!==0||t.z!==0});
   }
  }
  jumpEdge=crouch=false;const a=son(),contact=footfalls.step(dt,p,{active:!!a});if(contact)pas?.play(lieu.terrain.matiere(p.x,p.z),{destination:a.destination,crouched:contact.crouched,speed:contact.speed,foot:contact.foot,landing:contact.kind==='landing'});
  placerCamera(dt,vise);
  if(armes&&!repos&&!pose){
   if(melee)game.melee(viser().direction);if(charge){const r=viser();game.throwCharge(r.origin,r.direction);}
   tire=fire.requested(held||t.fire||c.fire,game.weapon,game.time);const n=game.ammo[game.weaponIndex],r=tire||game.charge||tenue>=6?viser():null;
   if(r)armes.verrou.update({game,camera,origin:r.origin,direction:r.direction,viewport:canvas,enemies:[]});
   if(tire||game.charge)armes.verrou.fire(game,tire,dt,r.origin,r.direction);else{game.triggerHeld=false;game.semiPending=false;}if(game.ammo[game.weaponIndex]<n)fire.consume();
  }else{game.triggerHeld=false;armes?.verrou.clear();}
  melee=charge=false;heros(dt,sprint,tire);const suite=game.drainEvents();armes?.image(dt,{evenements:suite,yaw,pitch,visee,sprint,tire,camera,audio:a});
  compagnon.update(dt,{game,camera,active:!repos,escort:lieu.escorte(),assistance:false,torchEnabled:false,tracked:false,reloadGun:null,audioContext:a,sound:!!a});
  const d=Math.hypot(e.x-p.x,e.z-p.z),loin=d>14&&!lieu.abrite();hud.setContext(pose?'':contexte);
  hud.setObjective({label:lieuNom||'VALLÉE AEGIS',detail:texte||(loin?'Le '+NOMS[lieu.kind]+' t’attend':'Exploration libre'),guided:loin,guidance:loin?arrowGuidance(p,{x:e.x,z:e.z,y:e.y},yaw):null});
  const cache=repos||!!pose||visee>.5;if(mire.hidden!==cache)mire.hidden=cache;hud.update(vueHud,{calme:calme()});bouge=Math.hypot(x,z);return veut;
 }
 // ---- clavier et souris, comme dans les niveaux
 document.addEventListener('keydown',e=>{
  if(!vif()||e.target?.matches?.('input,textarea,select'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;
  const k={KeyF:'interact',KeyC:'crouch',KeyR:'reload',KeyE:'next',KeyX:'melee',KeyB:'charge'}[e.code];if(k)action(k);else if(e.code==='KeyV')choisirVue(view==='fps'?'third':'fps');else if(e.code==='Space'||e.code==='KeyJ')jumpEdge=true;});
 addEventListener('blur',()=>{if(actif)lacher();});
 canvas.addEventListener('pointerdown',e=>{if(!vif()||e.pointerType!=='mouse')return;if(e.button===2){aimHeld=true;return;}if(e.button!==0)return;if(document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}return;}held=true;fire.press(game.time);});
 addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;if(e.button===2)aimHeld=false;else if(e.button===0)held=false;});
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas)held=aimHeld=false;});
 document.addEventListener('mousemove',e=>{if(vif()&&document.pointerLockElement===canvas)regarder(e.movementX*.00235*sens,e.movementY*.00235*sens);});
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
 const etat=()=>{const p=game.player;return {x:p.x,z:p.z,y:p.elevation,yaw,vx:game.playerVelocity?.x||0,vz:game.playerVelocity?.z||0,grounded:p.grounded,crouched:p.crouched};};
 return {
  camera,preparer,choisirVue,get vue(){return view;},get actif(){return actif;},get game(){return game;},hud,compagnon,
  montrerTout(oui){armes?.montrerTout(oui);compagnon.root.visible=!!oui;},
  /** Le terrain et l'engin de cette sortie. */
  lier(l){lieu={...l,marche:creerMarche(l.terrain,l.libre)};obstacles=[];},
  /** Départ du refuge : l'équipement est relu. */
  partir(j){equiper(j);obstacles=[];},
  /** À pied : le HUD du jeu remplace le tableau de bord. */
  descendre(q,a){view=readPreferredView();poserJoueur(q,a);pitch=0;visee=0;obstacles=[];actif=true;pause=false;lacher();footfalls.reset();compagnon.reset();document.body.classList.add('a-pied','pw-unified-hud','pw-immersion-hud');document.body.dataset.pwHero=hero;hud.setVisible(true);boite.hidden=false;ranger();placerObstacles();placerCamera(.016,false);},
  /** À bord, ou de retour au refuge : tout ce qui est à pied s'efface. */
  monter(){if(!actif)return;actif=false;lacher();cover.exit();cover.show(false);armes?.cacher();compagnon.root.visible=false;hud.setVisible(false);boite.hidden=true;document.body.classList.remove('a-pied','pw-unified-hud');ranger();if(document.pointerLockElement===canvas)document.exitPointerLock?.();},
  suspendre(oui){if(!actif){pause=false;return;}pause=!!oui;hud.setVisible(!oui);if(oui){lacher();footfalls.reset();pas?.pause();}},
  image,etat,get stick(){return bouge;},regard(a,b=0){yaw=a;pitch=b;}
 };
}
