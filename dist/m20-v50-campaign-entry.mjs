import {meshFloorSurfaces} from 'pw/m20-floor-v46.mjs';
import {optimizeStaticRender} from 'pw/m20-static-render-v39.mjs';
import {makePerformanceMeter} from 'pw/m20-performance-meter-v39.mjs';
const sasBulkhead=[[104.94, 125.42, -2.67, 4.66], [134.58, 153.04, -2.67, 4.66], [125.42, 127.51, -2.67, 4.66], [132.49, 134.58, -2.67, 4.66], [127.51, 132.49, 0.27, 4.66]].map(([x0,x1,y0,y1],i)=>({id:'V18-sas-cloison-'+i,kind:'cloison de confinement',x:(x0+x1)/2-140,z:120.2,y:y0,hx:(x1-x0)/2,hz:.62,height:y1-y0,navPad:.055}));
const centralReturnEdges=[[-14.96,-12.4,-14.96],[-5.6,-3.34,-3.34]].flatMap(([a,b,x],i)=>{
 const R=(x0,z0,x1,z1,k)=>({...railCollision([x0-140,5,z0+105],[x1-140,5,z1+105],1.16),id:'centrale-rive-'+i+'-'+k});
 return [R(x,23.04,x,25.75,'cote'),R(a,25.75,b,25.75,'bout')];
});
const centralLandingRails=[5,-4].flatMap(y=>{
 const make=(a,b,id)=>({...railCollision([a[0]-140,y,a[1]+105],[b[0]-140,y,b[1]+105],1.16),id:'centrale-quai-'+y+'-'+id});
 return [-12.4,-5.6].flatMap(x=>[[23,23.41],[25.62,27.60]].map(([a,b])=>make([x,a],[x,b],x+'-'+a))).concat(make([-12.4,27.6],[-5.6,27.6],'fond'));
});
import {recordHideoutArrival,hideoutURL} from 'pw/hideout-state.js';
import {readNanoProfile} from 'pw/nano-forge.js';
import {railCollision} from 'pw/world-collision.js';
const rotundaRails=Array.from({length:6},(_,j)=>{
 const a=j*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
 return [-2.59,2.59].map(w=>{
  const pt=r=>[-10+r*c-w*s,12,105+r*s+w*c];
  return {...railCollision(pt(10.47),pt(21.75),1.18),id:'rotonde-garde-'+j+'-'+Math.sign(w)};
 });
}).flat();
import {attachPrimeAccessMarkers} from 'pw/m20-prime-balisage-v6.mjs';
import {alignProps} from 'pw/m20-v4-collision.mjs';
import {additionalWalls} from 'pw/m20-v4-additional.mjs';
import {createConvergenceHalos} from 'pw/m20-halos.mjs';
import * as T from 'three';
import {GLTFLoader} from 'pw/vendor/addons/loaders/GLTFLoader.js';
import {ArenaGame,WEAPONS} from 'pw/game-logic.js';
import {mountCombatHud} from 'pw/combat-hud.js';
import {createPinkWarsTouch,createPinkWarsInput} from 'pw/level2-input.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from 'pw/touch-orbit.js';
import {replaceValleyFacade} from 'pw/vallee-nocturne/facade.mjs';
import {makeNativeValley} from 'pw/m20-vallee-v14.mjs';
import {createBriefMission} from 'pw/m20-brief-mission-v11.mjs';
import {createZoneGates} from 'pw/m20-zone-gates-v24.mjs';
import {briefWalls} from 'pw/m20-brief-walls-v13.mjs';
import {extraBoundary} from 'pw/m20-enclosure-extra.mjs';
import {createConvergenceLifts,wrapConvergenceTraversal,bindConvergenceLiftArt} from 'pw/m20-lifts-brief.mjs';
import {createSceneCeilingProbe} from 'pw/player-ceiling.js';
import {createM20Art} from 'pw/m20-art-reference.mjs';
import * as L from 'pw/m20-plan-reference.mjs';
import {makeMappedPrimeArt} from 'pw/m20-prime-reference.mjs';

import {makeV37Materials} from 'pw/m20-material-pass-v37.mjs';
import materialTables from 'pw/m20-material-tables-v37.mjs';
let staticRoots=[],v39Optimization=null,performanceMeter=null;
let v37Materials=null,v37MaterialStats=null;
const $=s=>document.querySelector(s),surface=$('#play'),sheet=$('#sheet'),loader=new GLTFLoader();
const title=$('#title'),desc=$('#desc'),status=$('#load'),banner=$('#banner'),bossUI=$('#boss'),bossBar=$('#boss-bar');
const left=new T.Vector3(),forward=new T.Vector3(),camera=new T.PerspectiveCamera(67,1,.09,500);
const params=new URLSearchParams(location.search);
const campaign=globalThis.__PW_QA__!==true||globalThis.__PW_CAMPAIGN_QA__===true;
const inMemory=new Map();
const defaultDualHand=Object.getOwnPropertyDescriptor(ArenaGame.prototype,'nextDualHand').get;
const hostImport=name=>import(new URL('./'+name,location.href).href);
let shutdownAudioModule=null,shutdownAudio=null;
let playerControl=null,enemyControl=null,playerFactory=null,enemyFactory=null,film=null,filmOpening=false,filmMusic=null,audioCtx=null,lastViewState=null,finalized=false,soundKit=null,lamp=null,lampOn=false,combatFX=null,armorFX=null,effectsFactory=null,armorFactory=null,story=null,comms=null,transcript=[],spokenLeft=0;
const campaignStorage=(()=>{try{return campaign?globalThis.localStorage||null:null}catch{return null}})();
const initAudio=()=>{try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(AC&&!audioCtx)audioCtx=new AC();audioCtx?.resume?.().catch(()=>{});}catch{}};
if(campaign){document.addEventListener('pointerdown',initAudio,{once:true});document.addEventListener('keydown',initAudio,{once:true});}
const storage={getItem:k=>inMemory.get(k),setItem:(k,v)=>inMemory.set(k,v),removeItem:k=>inMemory.delete(k)};
let updateDawn=()=>{},dawnAmount=0,updateLocalLights=()=>{},opticalHalo=null,distributionLamp=null,refreshPrimeSigns=null;
let renderer,scene,art,game,mission,lift,primeArt,hud,touch,newHall=null,landing=null,syncLift=null,sasDoor=null,zoneGates=null;
let aim=false,crouchQueued=false,chargeQueued=false,meleeQueued=false,ceiling=null,sasOpening=0,lookAim=new T.Vector3(),triggerOrigin=new T.Vector3();
// Targeted rock replacements only; original source blobs remain bit-identical.
const V48_REMOVALS={"bas":["06 Roche stratifiée — 0","06 Roche stratifiée — 1","06 Roche stratifiée — 2","06 Roche stratifiée — 3"],"v26-canyon":["V26-01 · Chaîne lointaine continue et cols dissymétriques"],"v44-exterior":["V44-06 · Assise du complexe et vallons de la Terrasse de l’A"],"v28-canyon":["V28 · Épaulement 1 · bancs, selles et raccord au haut versan","V28 · Épaulement 2 · bancs, selles et raccord au haut versan","V28 · Épaulement 3 · bancs, selles et raccord au haut versan","V28 · Épaulement 4 · bancs, selles et raccord au haut versan","V28 · Épaulement 5 · bancs, selles et raccord au haut versan","V28 · Corniches latérales encastrées dans les affleurements"]};
function stripV48Rock(root,key){
 const names=V48_REMOVALS[key];if(!names?.length)return;
 const targets=[];root.traverse(o=>{if(o.isMesh||o.isGroup){const n=o.userData?.name??o.name;if(names.includes(n))targets.push(o);}});
 const found=targets.map(o=>o.userData?.name??o.name);
 if(found.length!==names.length||!names.every(n=>found.includes(n)))throw Error('V48 roche introuvable '+key+': '+JSON.stringify({names,found}));
 for(const o of targets)o.removeFromParent();
 root.updateMatrixWorld(true);
 root.userData.v48RemovedRock=found;
}
// Targeted rock replacements only; original source blobs remain bit-identical.
const V49_REMOVALS={"v48-exterior":["V48-01 · Versant ouest et pied du massif","V48-02 · Crête orientale et plis du col","V48-04 · Épaulement 1 et strates dans la masse","V48-04 · Épaulement 2 et strates dans la masse","V48-05 · Épaulement 3 et strates dans la masse","V48-05 · Épaulement 4 et strates dans la masse","V48-05 · Épaulement 5 et strates dans la masse"]};
function stripV49Rock(root,key){
 const names=V49_REMOVALS[key];if(!names?.length)return;
 const targets=[];root.traverse(o=>{if(o.isMesh||o.isGroup){const n=o.userData?.name??o.name;if(names.includes(n))targets.push(o);}});
 const found=targets.map(o=>o.userData?.name??o.name);
 if(found.length!==names.length||!names.every(n=>found.includes(n)))throw Error('V49 roche introuvable '+key+': '+JSON.stringify({names,found}));
 for(const o of targets)o.removeFromParent();
 root.updateMatrixWorld(true);
 root.userData.v49RemovedRock=found;
}
// Targeted rock replacements only; original source blobs remain bit-identical.
const V50_REMOVALS={"v26-canyon":["V26-02 · Crêtes de schiste et cirques suspendus est","V26-02 · Crêtes de schiste et cirques suspendus ouest"]};
function stripV50Rock(root,key){
 const names=V50_REMOVALS[key];if(!names?.length)return;
 const targets=[];root.traverse(o=>{if(o.isMesh||o.isGroup){const n=o.userData?.name??o.name;if(names.includes(n))targets.push(o);}});
 const found=targets.map(o=>o.userData?.name??o.name);
 if(found.length!==names.length||!names.every(n=>found.includes(n)))throw Error('V50 roche introuvable '+key+': '+JSON.stringify({names,found}));
 for(const o of targets)o.removeFromParent();
 root.updateMatrixWorld(true);
 root.userData.v50RemovedRock=found;
}
const loadGLB=async key=>{
 const a=await fetch(new URL('./n20-assets/'+key+'.bin',"https://pink-wars-essai.invalid/v20-entry.mjs"));
 if(!a.ok)throw Error('Ressource manquante : '+key);
 const model=(await loader.parseAsync(await new Response(a.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),'')).scene;
 stripV48Rock(model,key);
 stripV49Rock(model,key);
 stripV50Rock(model,key);
 if(!['v24-portes','lifts','vault','detail-sas-door','v5-jonctions','v6-balisage'].includes(key))staticRoots.push(model);
 return model;
};
let paused=true,booted=false,loading=false,selected=params.get('character')==='lylu'?'lylu':'ghju',choice='start',running=false,used=false;
let yaw=0,pitch=0,real=0,frame=0,last=0,clock=0,press=false,sprintTouch=false,useQueued=false,reloadQueued=false,jumpQueued=false,draw=0;
let pauseMode='welcome',sizeX=0,sizeY=0,lastArm=false,quickArmed=false,noticeUntil=0,chosen='start',valley=null;
const keys=new Set(),input=createPinkWarsInput(),actors=new Map(),bolts=new Map(),direction=new T.Vector3();
const dataObj=new T.SphereGeometry(.11,7,5),pink=new T.MeshBasicMaterial({color:0xff72af}),blue=new T.MeshBasicMaterial({color:0x62cbff}),hostile=new T.MeshBasicMaterial({color:0xff7b57});
const mobgeo=new T.CapsuleGeometry(.38,.75,3,7),mobmat=new T.MeshStandardMaterial({color:0x33394d,roughness:.65,metalness:.48,emissive:0x581521,emissiveIntensity:.23});
function notice(text,seconds=2.2){banner.textContent=text;noticeUntil=clock+seconds;}
function modal(mode,t,d){
 playerControl?.clearCover();
 pauseMode=mode;paused=true;sheet.hidden=false;title.textContent=t;desc.textContent=d;
 if(document.pointerLockElement)document.exitPointerLock();
 press=false;aim=false;keys.clear();touch?.reset();hud?.setVisible(false);
 $('#launch').textContent=mode==='paused'?'Reprendre':mode==='down'?'Dernier point de reprise':'Commencer l’essai';
 $('#choices').hidden=mode!=='welcome';$('#pick').hidden=mode!=='welcome';$('#shortcuts').hidden=mode!=='welcome';
 $('#reset').hidden=mode==='welcome';$('#launch').hidden=mode==='done';status.textContent='';if(campaign){$('#home-link').hidden=mode==='welcome';$('#epilogue-replay').hidden=mode!=='done';$('#view-toggle').hidden=mode!=='paused';}
}
function active(){return running&&!paused&&!loading&&!film&&!filmOpening;}
function playerPosition(){if(valley?.active){const p=valley.position;return {...p,elevation:p.y,grounded:p.grounded!==false,crouched:!!p.crouched};}return game?.player;}
function toggleLamp(){lampOn=!lampOn;if(lamp)lamp.intensity=lampOn?24:0;notice(lampOn?'LAMPE ALLUMÉE':'LAMPE ÉTEINTE',1.2);}
function syncShotSounds(){for(const e of game.drainEvents?.()||game.events||[]){try{combatFX?.event?.(e);armorFX?.handle?.(e);if(!audioCtx||audioCtx.state!=='running'||!soundKit)continue;if(e.type==='shot')soundKit.playLaserShot(audioCtx,e,e.power||1,game.weapon.id);if(e.type==='reload')soundKit.playWeaponAction(audioCtx,game.weapon.id,'reload-out');if(e.type==='reloaded')soundKit.playWeaponAction(audioCtx,game.weapon.id,'reload-ready');if(e.type==='impact'&&!e.splash&&!e.launcher)soundKit.playLaserImpact?.(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});if(e.type!=='shot')soundKit.playEnemyEvent(audioCtx,e,{game,yaw});}catch{}}}
function toggleView(){playerControl?.toggleView?.();$('#view-toggle')?.setAttribute('aria-pressed',String(playerControl?.view==='third'));}
function aimFromCamera(){updateCamera();camera.getWorldDirection(direction);const a=playerControl?.aimRay?.({obstacles:valley?.active?[]:game?.obstacles||[],enemies:game?.enemies||[]});return a?.origin&&a?.direction?a:{origin:camera.position,direction};}
function sayNative(id){if(!campaign||!story)return 0;const lines=story.linesFor(id);if(id==='truth'){transcript=[];spokenLeft=0;comms?.clear?.();}transcript.push(...lines);return lines.reduce((n,l)=>n+story.lineSeconds(l.text)+.55,0);}
function tickNarrative(dt){if(!active())return;if(spokenLeft>0){spokenLeft=Math.max(0,spokenLeft-dt);}if(spokenLeft<=0&&transcript.length){const l=transcript.shift();spokenLeft=story.lineSeconds(l.text)+.55;comms?.push?.(l);if(!comms)notice(l.speaker?.name+' : '+l.text,spokenLeft);}comms?.update?.(dt,{hidden:false});}
function closeFinalFilm(){film?.close?.();film=null;filmOpening=false;filmMusic?.setScreenMusic?.('paused',20);$('#m20-film').hidden=true;$('#epilogue-close').hidden=true;sheet.hidden=false;$('#epilogue-replay').hidden=false;}
async function playFinalFilm(){if(!campaign||film||filmOpening)return;comms?.clear?.();filmOpening=true;sheet.hidden=true;hud?.setVisible(false);$('#epilogue-close').hidden=false;$('#m20-film').hidden=false;initAudio();try{const [{createM20Film},music]=await Promise.all([hostImport('m20-film-controller.js?v=vesper-ordre-dialogue-1'),hostImport('menu-music.js')]);if(!filmOpening)return;
 filmMusic=music;film=createM20Film(T,{compact:matchMedia('(pointer:coarse)').matches,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,gear:{ghju:readNanoProfile('ghju').equippedSuit,lylu:readNanoProfile('lylu').equippedSuit},getContext:()=>audioCtx});await film.ready;
 }catch(error){console.warn('Convergence : épilogue',error);closeFinalFilm();status.textContent='Épilogue momentanément indisponible.';}finally{filmOpening=false;}}
function finishCampaign(){if(!campaign){modal('done','Terrasse de l’Aube','Parcours d’essai terminé.');return;}
 if(!finalized){recordHideoutArrival({characterId:selected,level:20,game,completed:true});finalized=true;}
 modal('done','Terrasse de l’Aube','Mission accomplie. ORDRE est vaincu.');$('#home-link').hidden=false;$('#epilogue-replay').hidden=false;void playFinalFilm();}

function openRun(){
  sheet.hidden=true;paused=false;running=true;hud?.setVisible(true);
  if(!touch?.root)surface.focus({preventScroll:true});
}
function controller(){
 if(touch)return;
 touch=createPinkWarsTouch(surface,{swipeLook:true,onAim:v=>{aim=!!v;},onFire:v=>press=v,onInteract:()=>{useQueued=true;},onJump:()=>{jumpQueued=true;},onNext:()=>game?.cycleWeapon(),onReload:()=>{reloadQueued=true;},onCrouch:()=>{crouchQueued=true;},onView:toggleView,onAimView:a=>{if(a==='enter'&&playerControl?.view==='third'){playerControl.setView('fps');return true;}if(a==='exit'&&playerControl?.view==='fps'){playerControl.setView('third');return true;}return false;},onPause:()=>modal('paused','Pause','Reprends la partie quand tu veux.'),
 canStartLook:()=>active()&&!hud?.isOpen});
 hud=mountCombatHud({characterId:selected,aimView:()=>({camera,active:active()}),onAction:(kind,value)=>{
    if(!active())return;
    if(kind==='interact')useQueued=true;
    if(kind==='fire')press=!!value;
    if(kind==='aim')aim=!!value;
    if(kind==='jump')jumpQueued=true;
    if(kind==='crouch')crouchQueued=true;
    if(kind==='charge')chargeQueued=true;
    if(kind==='melee')meleeQueued=true;
    if(kind==='shield'&&!valley?.active)game.toggleProjectedShield();
    if(kind==='reload')reloadQueued=true;
    if(kind==='next')game?.cycleWeapon();
    if(kind==='sprint')sprintTouch=!!value;
    if(kind==='view')toggleView();if(kind==='lamp')toggleLamp();
 }});
 hud.setVisible(false);
}

// Two triangles of the modelled ramp-to-deck transition (local coordinates).
const turnRampAt=z=>-13.75-(z-8)*5.25/20.5;
const bridgeFloor=(x,z)=>{
 const a=(x+140-187.47)/1.55,b=(z-105-26.22222)/(28.47-26.22222);
 if(a<-1e-9||a>1+1e-9||b<-1e-9||b>1+1e-9)return null;
 const low=-18.994,high=turnRampAt(26.22222)+.006,tail=turnRampAt(28.47)+.006;
 return a+b<=1?low+a*(high-low):low+a*(tail-low)+(1-b)*(high-tail);
};
function traceBridge(a,b){
 let lo=0,hi=1;
 for(const [k,min,max] of [['x',47.47,49.02],['z',131.22222,133.47]]){
  const dv=b[k]-a[k];if(Math.abs(dv)<1e-8){if(a[k]<min||a[k]>max)return null;continue;}
  const t=(min-a[k])/dv,u=(max-a[k])/dv;lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));
 }
 if(lo>hi)return null;
 const sum=p=>(p.x-47.47)/1.55+(p.z-131.22222)/2.24778;
 const A=sum(a),B=sum(b),d=(1-A)/(B-A),pts=[lo,...(d>lo&&d<hi?[d]:[]),hi];
 const gap=t=>a.y+(b.y-a.y)*t-(bridgeFloor(Math.max(47.47,Math.min(49.02,a.x+(b.x-a.x)*t)),Math.max(131.22222,Math.min(133.47,a.z+(b.z-a.z)*t)))??-100);
 for(let i=1;i<pts.length;i++){const t=pts[i-1],u=pts[i],g=gap(t),h=gap(u);if(g>=-.0001&&h<-.0001)return t+(u-t)*Math.max(0,g)/(g-h);}
 return null;
}
const turnRailing=[
 {...railCollision([49,turnRampAt(8)+0,113],[49,turnRampAt(26.22222),131.22222],1.16),id:'V17-rampe-rive'},
 {...railCollision([47.47,-19,131.22222],[49,turnRampAt(26.22222),131.22222],1.16),id:'V17-palier-rive'}
];
function closedTraversal(){
 const t=wrapConvergenceTraversal(L.createTraversal(),lift);
 const cap=(x,z)=>x>=-12.42&&x<=-7.58&&z>=124.90&&z<=130.70;
 const apron=(x,z)=>x>=-175&&x<=-100&&z>=128.91&&z<=132.55;
 // The visible entrance slab and ladder quay extend 6 m farther than the old access rectangle.
 const entryDeck=(x,z)=>z>=133&&z<=147.45&&Math.abs(x+140)<=(z<=143.65?3.18:1.80);
 const entryBoundary=(x,z,r=0,e)=>{if(z<=133||!e||e.elevation<11.5)return true;
  // Only constrain the approach from/to the hangar, not any other sector at the same z.
  if(Math.abs(x+140)>8&&Math.abs(e.x+140)>8)return true;
  return z<=147.45-r&&Math.abs(x+140)<=(z<=143.65?3.18:1.80)-r;
 };
 const surfaces=(x,z,tm)=>{const a=t.surfaces(x,z,tm),b=bridgeFloor(x,z);for(const q of meshFloorSurfaces(x,z))if(!a.some(p=>Math.abs(p.height-q.height)<.02))a.push(q);if(entryDeck(x,z))a.push({id:'V45-quai-entree',height:12,surface:'metal'});if(b!==null)a.push({id:'V17-palier-liaison',height:b,surface:'metal'});if(cap(x,z))a.push({id:'trémie-haute-protégée',height:12,surface:'metal'});return apron(x,z)?a.concat({id:'centrale-plage-sud',height:-4,surface:'metal'}):a;};
 return {...t,surfaces,canWalk:(x,z,r,e)=>(!t.canWalk||t.canWalk(x,z,r,e))&&entryBoundary(x,z,r,e),height:(x,z,tm,max=Infinity)=>Math.max(-65,...surfaces(x,z,tm).filter(q=>q.height<=max).map(q=>q.height)),traceGround(a,b){
  const hit=t.traceGround(a,b);
  if(a.y===b.y)return hit;
  let best=hit;const bridgeHit=traceBridge(a,b);if(bridgeHit!=null)best=best==null?bridgeHit:Math.min(best,bridgeHit);for(const [height,inBounds] of [[-4,apron],[12,cap],[12,entryDeck],[12,(x,z)=>meshFloorSurfaces(x,z).some(q=>q.height===12)],[5,(x,z)=>meshFloorSurfaces(x,z).some(q=>q.height===5)]]){
   const f=(height-a.y)/(b.y-a.y);if(f>0&&f<=1&&inBounds(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))best=best==null?f:Math.min(best,f);
  }return best;
 }};
}
function virtualScene(){
 for(const m of actors.values())return42(m,actorPool42,24);actors.clear();for(const m of bolts.values())return42(m,boltPool42,96);bolts.clear();playerControl?.dispose?.();enemyControl?.dispose?.();combatFX?.dispose?.();armorFX?.dispose?.();shutdownAudio?.stop?.();combatFX=armorFX=null;lamp?.removeFromParent?.();lamp?.target.removeFromParent?.();playerControl=enemyControl=null;
 v39Optimization?.dispose();staticRoots=[];v39Optimization=null;scene=new T.Scene();scene.add(camera);if(campaign){lamp=new T.SpotLight(0xf4f1e6,lampOn?24:0,26,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp,lamp.target);}opticalHalo=createConvergenceHalos(T,scene,{low:matchMedia('(pointer:coarse)').matches});
 art=createM20Art(T,scene,{inspection:true});
 dawnAmount=0;
 const baseSky=scene.background.clone(),baseFog=scene.fog.color.clone(),sunColor=art.sun.color.clone(),sunPosition=art.sun.position.clone();
 const warmSky=new T.Color(0x9b8584),warmFog=new T.Color(0xb19a91),warmSun=new T.Color(0xffbb7e),sunrise=new T.Vector3(123,19,46);
 updateDawn=()=>{
   if(valley?.active)return;
   const p=game.player,t=p.elevation>10?T.MathUtils.smoothstep(p.x,66.8,84):0;
   if(t===dawnAmount)return;
   dawnAmount=t;scene.background.copy(baseSky).lerp(warmSky,t);scene.fog.color.copy(baseFog).lerp(warmFog,t);
   scene.fog.density=T.MathUtils.lerp(.0016,.0032,t);art.sun.color.copy(sunColor).lerp(warmSun,t);
   art.sun.position.copy(sunPosition).lerp(sunrise,t);art.sun.intensity=T.MathUtils.lerp(1.3,2.25,t);
 };
 zoneGates=createZoneGates();
 lift=createConvergenceLifts({changed:()=>mission?.refreshPrimeLift()});
 game=new ArenaGame([],Math.random,closedTraversal(),selected);
 // La version intégrée garde le même moteur et son identité de classe.
 // La main exposée sélectionne le canon, le tir et le flash du DUO.
 Object.defineProperty(game,'nextDualHand',{
  get(){return this.coverShotHand??defaultDualHand.call(this);}
 });
 if(campaign&&enemyFactory){shutdownAudio=shutdownAudioModule?.createRobotShutdownAudio({getContext:()=>audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});enemyControl=enemyFactory(T,scene,game,{notice,camera,renderer,low:matchMedia('(pointer:coarse)').matches,onSound:(kind,source)=>shutdownAudio?.play(kind,source)});}
 primeArt=makeMappedPrimeArt(T,scene,{low:matchMedia('(pointer:coarse)').matches});
 mission=createBriefMission({game,lift,character:selected,walls:o=>[...alignProps(briefWalls(o).filter(b=>!(b.y===-4&&Math.abs(b.z-129)<.001&&b.height===9))),...extraBoundary,...additionalWalls,...rotundaRails,...centralLandingRails,...centralReturnEdges,...turnRailing,...sasBulkhead,...zoneGates.obstacles,...[{"x":68.052,"y":12,"z":93.48750000000001,"hx":0.051,"hz":3.4324999999999974,"height":1.182,"kind":"Retour vitré de la Terrasse","surface":"Garde-corps","navPad":0.025},{"x":68.052,"y":12,"z":116.51249999999999,"hx":0.051,"hz":3.4324999999999974,"height":1.182,"kind":"Retour vitré de la Terrasse","surface":"Garde-corps","navPad":0.025}],...[{"x":-13.285,"y":-2.65,"z":122.56,"hx":0.147,"hz":1.7800000000000011,"height":4.37,"kind":"Paroi du vestibule de confinement","surface":"Vestibule","navPad":0.025},{"x":-6.715,"y":-2.65,"z":122.56,"hx":0.147,"hz":1.7800000000000011,"height":4.37,"kind":"Paroi du vestibule de confinement","surface":"Vestibule","navPad":0.025}],...[{"x":-172.55,"y":-4,"z":105,"hx":1.91,"hz":2.57,"height":2.91,"kind":"Groupe de refroidissement","surface":"Pompes auxiliaires","navPad":0.025}],...[{"x":36.7,"y":12,"z":112.34,"hx":1.38,"hz":0.65,"height":1.95,"kind":"Pupitre de concordance","surface":"Pupitre de concordance","navPad":0.025}],...[{"x":5.56,"y":-19,"z":91.2,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":96.0,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":100.8,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":105.6,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":110.4,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":115.2,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":5.56,"y":-19,"z":120.0,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":91.2,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":96.0,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":100.8,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":105.6,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":110.4,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":115.2,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025},{"x":-25.560000000000002,"y":-19,"z":120.0,"hx":0.54,"hz":0.5,"height":4.4,"kind":"Armoire de distribution","surface":"Armoire de distribution","navPad":0.025}],...[{"x":65.62,"y":12.0,"z":111.84,"hx":0.73,"hz":0.505,"height":2.53,"surface":"Baie de veille","kind":"Baie de veille","navPad":0.03}],...[{"x":-14.299999999999997,"y":1.56,"z":119.03999999999999,"hx":0.7,"hz":0.535,"height":1.62,"surface":"Caisson de filtration","kind":"Caisson de filtration","navPad":0.03},{"x":-5.699999999999989,"y":1.56,"z":119.03999999999999,"hx":0.7,"hz":0.535,"height":1.62,"surface":"Caisson de filtration","kind":"Caisson de filtration","navPad":0.03},{"x":-10,"y":2.02,"z":119.03,"hx":2.07,"hz":0.455,"height":0.67,"surface":"Plénum du sas","kind":"Plénum du sas","navPad":0.03}],...[{"x":-86.62,"y":12,"z":122.03,"hx":0.925,"hz":2.475,"height":1.24,"surface":"Convoyeur de réception","kind":"Convoyeur de réception","navPad":0.03},{"x":-87.5,"y":13.18,"z":122.66,"hx":0.12,"hz":0.52,"height":1.52,"surface":"Joue de portique","kind":"Joue de portique","navPad":0.03},{"x":-85.74,"y":13.18,"z":122.66,"hx":0.12,"hz":0.52,"height":1.52,"surface":"Joue de portique","kind":"Joue de portique","navPad":0.03},{"x":-86.62,"y":14.63,"z":122.66,"hx":0.97,"hz":0.52,"height":0.26,"surface":"Chapeau du portique","kind":"Chapeau du portique","navPad":0.03},{"x":-86.62,"y":13.206,"z":120.46000000000001,"hx":0.54,"hz":0.4,"height":0.61,"surface":"Caisson du convoyeur","kind":"Caisson du convoyeur","navPad":0.03},{"x":-78.09,"y":12,"z":122.08,"hx":1.09,"hz":0.52,"height":2.45,"surface":"Magasin de transit","kind":"Magasin de transit","navPad":0.03},{"x":-88.3,"y":12,"z":123.2,"hx":0.52,"hz":0.34,"height":1.94,"surface":"Filtres du portique","kind":"Filtres du portique","navPad":0.03},{"x":-85.22999999999999,"y":12,"z":123.45,"hx":0.35,"hz":0.26,"height":1.84,"surface":"Pupitre de transit","kind":"Pupitre de transit","navPad":0.03}],...[{"x":-49.03,"y":12,"z":88.17,"hx":1.19,"hz":0.74,"height":1.66,"surface":"Banc antivibratoire","kind":"Banc antivibratoire","navPad":0.03},{"x":-49.21000000000001,"y":13.49,"z":88.16,"hx":0.7,"hz":0.415,"height":1.89,"surface":"Tête du comparateur","kind":"Tête du comparateur","navPad":0.03},{"x":-42.31999999999999,"y":12,"z":88.2,"hx":0.805,"hz":0.45,"height":1.55,"surface":"Desserte des étalons","kind":"Desserte des étalons","navPad":0.03},{"x":-49.68000000000001,"y":12,"z":86.39,"hx":0.195,"hz":1.21,"height":0.29,"surface":"Caniveau du banc","kind":"Caniveau du banc","navPad":0.03},{"x":-42.0,"y":12,"z":86.17,"hx":0.82,"hz":0.36,"height":2.07,"surface":"Râtelier de calibration","kind":"Râtelier de calibration","navPad":0.03}],...[{"x":-67.9,"y":12,"z":121.48,"hx":0.75,"hz":0.72,"height":2.86,"surface":"Lecteur magnétique 1","kind":"Lecteur magnétique 1","navPad":0.03},{"x":-66.36,"y":12,"z":121.48,"hx":0.75,"hz":0.72,"height":2.86,"surface":"Lecteur magnétique 2","kind":"Lecteur magnétique 2","navPad":0.03},{"x":-58.45,"y":12,"z":121.39,"hx":0.98,"hz":0.64,"height":2.79,"surface":"Cartouchier","kind":"Cartouchier","navPad":0.03},{"x":-63.099999999999994,"y":15.77,"z":121.56,"hx":5.18,"hz":0.225,"height":0.29,"surface":"Chemin de fibres","kind":"Chemin de fibres","navPad":0.03},{"x":-60.019999999999996,"y":12,"z":120.9,"hx":0.6,"hz":0.385,"height":1.84,"surface":"Table de numérisation","kind":"Table de numérisation","navPad":0.03},{"x":-67.9,"y":14.86,"z":121.66,"hx":0.16,"hz":0.16,"height":3.46,"surface":"Gaine verticale d’extraction","kind":"Gaine verticale d’extraction","navPad":0.03},{"x":-66.36,"y":14.86,"z":121.66,"hx":0.16,"hz":0.16,"height":3.46,"surface":"Gaine verticale d’extraction","kind":"Gaine verticale d’extraction","navPad":0.03}],...[{"x":-129.65,"y":5.01,"z":83.22,"hx":0.99,"hz":0.78,"height":1.62,"surface":"Convertisseur de transfert 1","kind":"Convertisseur de transfert 1","navPad":0.03},{"x":-130.2,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-129.65,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-129.1,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-127.3,"y":5.01,"z":83.22,"hx":0.99,"hz":0.78,"height":1.62,"surface":"Convertisseur de transfert 2","kind":"Convertisseur de transfert 2","navPad":0.03},{"x":-127.85,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-127.3,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-126.75,"y":6.61,"z":83.22,"hx":0.18,"hz":0.18,"height":1.08,"surface":"Isolateur","kind":"Isolateur","navPad":0.03},{"x":-126.63,"y":8.868,"z":83.05,"hx":4.385,"hz":0.47,"height":0.435,"surface":"Collecteur à double enveloppe","kind":"Collecteur à double enveloppe","navPad":0.03},{"x":-126.05,"y":5.01,"z":83.74,"hx":0.34,"hz":0.2,"height":1.41,"surface":"Pupitre de mesure","kind":"Pupitre de mesure","navPad":0.03},{"x":-130.85,"y":5.01,"z":83.575,"hx":0.06,"hz":1.295000000000001,"height":1.18,"surface":"Rambarde de transfert","kind":"Rambarde de transfert","navPad":0.03},{"x":-129.88,"y":5.01,"z":84.82,"hx":1.0199999999999998,"hz":0.06,"height":1.18,"surface":"Rambarde de transfert","kind":"Rambarde de transfert","navPad":0.03},{"x":-126.175,"y":5.01,"z":84.82,"hx":0.6150000000000004,"hz":0.06,"height":1.18,"surface":"Rambarde de transfert","kind":"Rambarde de transfert","navPad":0.03}],...[{"x":-128,"y":-4,"z":83.2,"hx":0.69,"hz":0.785,"height":2.71,"surface":"Baie S01","kind":"Baie S01","navPad":0.03},{"x":-128,"y":-1.3,"z":83.0,"hx":0.24,"hz":0.24,"height":2.8,"surface":"Baie S01 · gaine","kind":"Baie S01 · gaine","navPad":0.03},{"x":-126.57,"y":-4,"z":83.2,"hx":0.69,"hz":0.785,"height":2.71,"surface":"Baie S02","kind":"Baie S02","navPad":0.03},{"x":-126.57,"y":-1.3,"z":83.0,"hx":0.24,"hz":0.24,"height":2.8,"surface":"Baie S02 · gaine","kind":"Baie S02 · gaine","navPad":0.03},{"x":-125.14,"y":-4,"z":83.2,"hx":0.69,"hz":0.785,"height":2.71,"surface":"Baie S03","kind":"Baie S03","navPad":0.03},{"x":-125.14,"y":-1.3,"z":83.0,"hx":0.24,"hz":0.24,"height":2.8,"surface":"Baie S03 · gaine","kind":"Baie S03 · gaine","navPad":0.03},{"x":-126.57,"y":1.27,"z":83.0,"hx":2.26,"hz":0.305,"height":0.58,"surface":"Collecteur ventilation","kind":"Collecteur ventilation","navPad":0.03},{"x":-125.16,"y":1.27,"z":82.09,"hx":0.32,"hz":0.955,"height":0.59,"surface":"Départ mural ventilation","kind":"Départ mural ventilation","navPad":0.03},{"x":-131.76,"y":-2.79,"z":94.5,"hx":0.45,"hz":0.52,"height":0.91,"surface":"Prise de mesure et câblage","kind":"Prise de mesure et câblage","navPad":0.03},{"x":-116.76,"y":-2.79,"z":94.5,"hx":0.45,"hz":0.52,"height":0.91,"surface":"Prise de mesure et câblage","kind":"Prise de mesure et câblage","navPad":0.03},{"x":-124.51,"y":-0.13,"z":81.94,"hx":7.55,"hz":0.245,"height":0.29,"surface":"Chemin de câbles mural","kind":"Chemin de câbles mural","navPad":0.03},{"x":-128.97,"y":-4,"z":83.965,"hx":0.085,"hz":1.5149999999999992,"height":1.22,"surface":"Rambarde de service","kind":"Rambarde de service","navPad":0.03},{"x":-124.17,"y":-4,"z":83.965,"hx":0.085,"hz":1.5149999999999992,"height":1.22,"surface":"Rambarde de service","kind":"Rambarde de service","navPad":0.03}],...[[102.51,.67],[157.545,.675]].flatMap(([x,hx])=>[-1,1].map(side=>({x:x-140,z:105+side*6.58,y:12,hx,hz:1.99,height:7.5,kind:'Joue de raccord',navPad:.055}))),{id:'controle-distribution',x:-129.865,z:105.995,y:-4,hx:.795,hz:.815,height:1.765,kind:'Pupitre de distribution',navPad:.055}],door:opened=>{sasOpening=opened?1:0;},
  campaign,storage:campaignStorage,onNarrative:sayNative,notice,checkpointNotice:t=>notice('POINT DE CONTRÔLE · '+t),finish:finishCampaign});
 landing=new T.Mesh(new T.BoxGeometry(3.60,.28,4.82),new T.MeshStandardMaterial({color:0x303743,metalness:.7,roughness:.5}));landing.position.set(-140,11.86,143.7);
 const lamps=[
 [-160,0,105,0xc0e4ff,570,19],[-142,0,109,0xc4e4ff,590,19],[-124,0,106,0xc4deff,650,19],
 [-80,16.3,103,0xd3e5ff,410,19],[-58,16.1,103,0xc9dfff,290,15],[-10,1.8,122,0xb7dcff,395,15],
 [33,-7.8,109,0xddf0ff,490,18],[52,-17,130,0xacc7ff,420,18],[-10,-13,121,0xd0e7ff,515,17]
 ];
 const lightPool=Array.from({length:matchMedia('(pointer:coarse)').matches?2:3},()=>{
  const l=new T.PointLight(0xffffff,0,20,2);l.name='Éclairage local des volumes corrigés';art.root.add(l);return l;
 });
 let nearLightAt=-1000;
 updateLocalLights=(cam)=>{
  if(Math.abs(cam.x-nearLightAt.x)<2&&Math.abs(cam.y-nearLightAt.y)<1.5&&Math.abs(cam.z-nearLightAt.z)<2)return;
  nearLightAt={x:cam.x,y:cam.y,z:cam.z};
  const dist=q=>(q[0]-cam.x)**2+(q[1]-cam.y)**2+(q[2]-cam.z)**2;
  const list=[...lamps].sort((a,b)=>dist(a)-dist(b));
  lightPool.forEach((l,i)=>{const [x,y,z,c,p,reach]=list[i];l.position.set(x,y,z);l.color.setHex(c);l.distance=reach;l.intensity=p;});
 };
 ceiling=createSceneCeilingProbe(T,scene);game.playerCeiling=ceiling;
 return Promise.all([
  loadGLB('v24-portes').then(m=>{m.position.set(-140,0,105);m.name='V24 · Dix portes télescopiques';scene.add(m);zoneGates.bind(m);}),
  loadGLB('v25-industry').then(m=>{m.position.set(-140,0,105);m.name='V25 · Centrale et distribution';scene.add(m);}),
  loadGLB('v26-industry').then(m=>{m.position.set(-140,0,105);m.name='V26 · Distribution haute';scene.add(m);}),
  loadGLB('v27-industry').then(m=>{m.position.set(-140,0,105);m.name='V27 · Galerie technique';scene.add(m);}),
  loadGLB('v28-industry').then(m=>{m.position.set(-140,0,105);m.name='V28 · Archives techniques';scene.add(m);}),
  loadGLB('v29-industry').then(m=>{m.position.set(-140,0,105);m.name='V29 · Annexe M01';scene.add(m);}),
  loadGLB('v30-industry').then(m=>{m.position.set(-140,0,105);m.name='V30 · Équipements de Convergence';scene.add(m);}),
  loadGLB('v31-industry').then(m=>{m.position.set(-140,0,105);m.name='V31 · Finitions intérieures';scene.add(m);}),
  loadGLB('v32-industry').then(m=>{m.position.set(-140,0,105);m.name='V32 · Équipements intérieurs';scene.add(m);}),
  loadGLB('v33-industry').then(m=>{m.position.set(-140,0,105);m.name='V33 · Équipements intérieurs';scene.add(m);}),
  loadGLB('v34-industry').then(m=>{m.position.set(-140,0,105);m.name='V34 · Équipements intérieurs';scene.add(m);}),
  loadGLB('v35-industry').then(m=>{m.position.set(-140,0,105);m.name='V35 · Équipements intérieurs';scene.add(m);}),
  loadGLB('v38-industry').then(m=>{m.position.set(-140,0,105);m.name='V38 · Corrections intérieures';scene.add(m);}),
  loadGLB('v40-industry').then(m=>{m.position.set(-140,0,105);m.name='V40 · Raccords intérieurs';scene.add(m);}),
  loadGLB('v41-industry').then(m=>{m.position.set(-140,0,105);m.name='V41 · Raccords intérieurs';scene.add(m);}),
  loadGLB('v43-industry').then(m=>{m.position.set(-140,0,105);m.name='V43 · Raccords sortie';scene.add(m);}),
  loadGLB('v44-industry').then(m=>{m.position.set(-140,0,105);m.name='V44 · Finitions intérieures';scene.add(m);}),
  loadGLB('v46-industry').then(m=>{m.position.set(-140,0,105);m.name='V46 · Finitions intérieures';scene.add(m);}),
  loadGLB('v47-industry').then(m=>{m.position.set(-140,0,105);m.name='V47 · Finitions intérieures';scene.add(m);}),
  loadGLB('v48-industry').then(m=>{m.position.set(-140,0,105);m.name='V48 · Finitions intérieures';scene.add(m);}),
  loadGLB('v49-industry').then(m=>{m.position.set(-140,0,105);m.name='V49 · Finitions intérieures';scene.add(m);}),
  loadGLB('v50-industry').then(m=>{m.position.set(-140,0,105);m.name='V50 · Finitions intérieures';scene.add(m);}),
  art.ready.then(([u,l])=>{
   stripV50Rock(u,'haut');stripV50Rock(l,'bas');
   stripV49Rock(u,'haut');stripV49Rock(l,'bas');
   stripV48Rock(u,'haut');stripV48Rock(l,'bas');
   staticRoots.push(u,l);
   newHall=u;
   const old=[];u.traverse(o=>{if(/terrasse.*feuilles.*(?:vert|bronze)/i.test(o.name))old.push(o)});
   if(old.length!==2)throw Error('Massifs de la Terrasse à remplacer : '+old.length);
   for(const o of old)o.removeFromParent();
  }),
  loadGLB('lifts').then(m=>{m.position.set(-140,0,105);scene.add(m);syncLift=bindConvergenceLiftArt(m,lift);}),
  loadGLB('vault').then(v=>{v.position.set(145,-19,-74);primeArt.mountVault(v);}),
  loadGLB('closed-arena').then(m=>{m.position.set(-10,-19,105);scene.add(m);}),
  loadGLB('closed-upper').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('closed-lower').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('closed-display').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('detail-optics').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('detail-finish-up').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('detail-finish-down').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('v23-pink').then(m=>{m.position.set(-140,0,105);m.name='V23 · Chambre PINK et accès';scene.add(m);}),
  loadGLB('v22-veille').then(m=>{m.position.set(-140,0,105);m.name='V22 · Plafond de la Salle de Veille';scene.add(m);}),
  loadGLB('v20-pont').then(m=>{m.position.set(-140,0,105);m.name='V20 · Pont roulant du hangar';scene.add(m);}),
  loadGLB('v19-charpente').then(m=>{m.position.set(-140,0,105);m.name='V19 · Charpente et réseau suspendu du hangar';scene.add(m);}),
  loadGLB('v18-sas').then(m=>{m.position.set(-140,0,105);m.name='V18 · Cloison blindée du sas';scene.add(m);}),
  loadGLB('detail-sas-door').then(m=>{m.position.set(-10,-2.65,120.2);scene.add(m);sasDoor=['Sas_Vantail_G','Sas_Vantail_D'].map(id=>m.getObjectByName(id));if(sasDoor.some(p=>!p))throw Error('Panneaux du sas introuvables');}),
  loadGLB('detail-finish-exterior').then(m=>{m.position.set(0,0,0);scene.add(m);}),
  loadGLB('v4-supports').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('v4-upper').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('v4-lower').then(m=>{m.position.set(-140,0,105);scene.add(m);}),
  loadGLB('v4-arena').then(m=>{m.position.set(-10,-19,105);scene.add(m);}),
  loadGLB('v5-jonctions').then(m=>{m.position.set(-140,0,105);scene.add(m);distributionLamp=m.getObjectByName('V5_Distribution_Status');if(!distributionLamp)throw Error('Voyant de distribution introuvable');distributionLamp.material=distributionLamp.material.clone();}),
  loadGLB('v6-balisage').then(m=>{m.position.set(-140,0,105);scene.add(m);const band=m.getObjectByName("V6_Sas_Bande");if(!band)throw Error("Témoin du sas absent");band.position.z=16.01;refreshPrimeSigns=attachPrimeAccessMarkers(m);}),
  loadGLB('v8-upper').then(m=>{m.position.set(-140,0,105);m.name="V8 · Hangar, Centrale, Mémoires et PINK";scene.add(m);}),
  loadGLB('v8-lower').then(m=>{m.position.set(-140,0,105);m.name="V8 · Finitions du puits et de Prime";scene.add(m);}),
  loadGLB('v8-terrace').then(m=>{m.position.set(-140,0,105);m.name="V8 · Finitions de la Terrasse de l’Aube";scene.add(m);}),
  loadGLB('v9-green').then(m=>{m.position.set(-140,0,105);m.name='V9 · Jardinières et houppiers de l’Aube';scene.add(m);}),
  loadGLB('v10-gallery').then(m=>{m.position.set(-140,0,105);m.name='V10 · Galerie – joints et chemins de câbles';scene.add(m);}),
  loadGLB('v11-rotunda').then(m=>{m.position.set(-140,0,105);m.name='V11 · Rotonde – garde-corps et ossature';scene.add(m);}),
  loadGLB('v12-gallery').then(m=>{m.position.set(-140,0,105);m.name='V12 · Galerie – repères des alcôves';scene.add(m);}),
  loadGLB('v13-veille').then(m=>{m.position.set(-140,0,105);m.name='V13 · Veille – embase et pupitre';scene.add(m);}),
  primeArt.ready
 ]);
}
async function startNew(){
 if(loading)return;loading=true;paused=true;valley=null;bossUI.hidden=true;sheet.hidden=false;status.textContent='Assemblage du décor et du HUD…';$('#launch').disabled=true;
 selected=$('#pick').value;finalized=false;
 try{
  if(!renderer){
    renderer=new T.WebGLRenderer({canvas:surface,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(1.35,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
    controller();
  }
  if(campaign&&!playerFactory&&!globalThis.__PW_QA__){
    const [playerModule,enemyModule]=await Promise.all([hostImport('m20-v32-player.mjs?v=epaule-1'),hostImport('m20-v44-enemies.mjs')]);
    playerFactory=playerModule.createV32Player;enemyFactory=enemyModule.createV32Enemies;const narrative=await Promise.allSettled([hostImport('m20-story.js?v=m20-convergence-v2-veille-1'),hostImport('hologram-comms.js')]);if(narrative[0].status==='fulfilled')story=narrative[0].value;if(narrative[1].status==='fulfilled'){comms=narrative[1].value.createHologramComms({getAudioContext:()=>audioCtx,soundEnabled:()=>active()});}void hostImport('laser-sound.js').then(m=>{soundKit=m;}).catch(()=>{});try{shutdownAudioModule=await hostImport('enemy-shutdown-audio.js');}catch(e){console.warn('Audio destruction',e);}const effects=await Promise.allSettled([hostImport('campaign-combat-effects.js'),hostImport('armor-feedback.js')]);if(effects[0].status==='fulfilled')effectsFactory=effects[0].value.createCampaignCombatEffects;if(effects[1].status==='fulfilled')armorFactory=effects[1].value.createArmorFeedback;
    if(typeof playerFactory!=='function'||typeof enemyFactory!=='function')throw Error('Modules de campagne indisponibles');
  }
  transcript=[];spokenLeft=0;comms?.clear?.();hud.setCharacter(selected);await virtualScene();v37Materials??=await makeV37Materials(T,materialTables);const inside=v37Materials.apply(scene,'industry');
  status.textContent='Chargement de la vallée et des tourelles…';
  let lighting=null;
  valley=await makeNativeValley(T,{loader,notice,loadBuilding:false,onKill:(unit,from)=>{if(campaign){enemyControl?.valleyKill(unit,from);game.kills++;game.score+=120;game.event('kill',{id:unit.id,form:unit.flight?'probe':unit.probe?'stalker':'turret',x:unit.x,y:unit.y,z:unit.z});}},nativeEffects:campaign&&!!effectsFactory,onCombatEvent:(type,e)=>game.event(type,e),onComplete:carry=>{
    mission.start({...carry,ammo:[...game.ammo],weaponIndex:game.weaponIndex},{reuseEquipment:campaign});refreshPrimeSigns?.(mission.phase,mission.prime?.phase,mission.primeArena.state,false);yaw=carry.yaw;ceiling.invalidate();
    const [bg,fog]=lighting;scene.background=bg;scene.fog=fog;
    valley.scene.traverse(o=>{if(o.isLight)o.visible=false;});
    scene.updateMatrixWorld(true);hud.reset();nativeHUD();notice('CONVERGENCE · HANGAR',3);sayNative('intro');
  },onDown:()=>modal('down','Reprendre dans la vallée','La reprise conserve le dernier point atteint dans la vallée.')});
  mission.start({...valley.position,hp:100,shield:50},{temporary:campaign});
  if(campaign){const primeProp=game.campaignPropTarget;game.campaignPropTarget=(a,b,t,shot)=>valley?.active?valley.target?.(a,b,t):primeProp?.(a,b,t,shot);enemyControl?.bindValley?.(valley);valley.setVitals?.(game.player.hp,game.shieldCapacity||0);if(playerFactory){playerControl=playerFactory(T,scene,camera,game,selected,{notice,low:matchMedia('(pointer:coarse)').matches});await Promise.race([playerControl.ready,new Promise(resolve=>setTimeout(resolve,3000))]);}try{if(effectsFactory)combatFX=effectsFactory(T,scene,selected,{low:matchMedia('(pointer:coarse)').matches});if(armorFactory)armorFX=armorFactory({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerControl?.rig?.model,getWeapon:()=>playerControl?.weapon,canControl:active,low:matchMedia('(pointer:coarse)').matches,accent:selected==='lylu'?0x80baff:0xef91b4,listener:()=>game.player,audio:()=>audioCtx});}catch(e){console.warn('Effets campagne',e);}valley.setNativeEffects?.(!!combatFX);}
refreshPrimeSigns?.(mission.phase,mission.prime?.phase,mission.primeArena.state,false);notice('',0);
  const oldValley=valley.scene.children.find(c=>!!c.getObjectByName('Terrain_sol'));
  if(!oldValley||!newHall)throw Error('Raccord de Convergence introuvable.');
  stripV50Rock(oldValley,'valley-base');
  stripV49Rock(oldValley,'valley-base');
  stripV48Rock(oldValley,'valley-base');
  const bridge=new T.Group();bridge.add(landing);
  replaceValleyFacade(valley.scene,oldValley,bridge);
  valley.scene.add(await loadGLB('valley-polish'));
  const strata=await loadGLB('v6-rocks');valley.scene.add(strata);valley.addCover(strata);
  const covers=await loadGLB('v7-abris');covers.name='V7_Abris_Racine';valley.scene.add(covers);valley.addCover(covers);
  const v8Outside=await loadGLB('v8-outdoor');v8Outside.name='V8 · Finition extérieure';v8Outside.position.set(0,0,0);valley.scene.add(v8Outside);
  const apron=await loadGLB('v14-apron');apron.name='V14 · Perron et drainage de l’échelle';valley.scene.add(apron);apron.updateMatrixWorld(true);
  const apronSurface=apron.getObjectByName('Surface_de_l’approche')||apron.getObjectByName('Surface de l’approche');
  const grade=apron.getObjectByName('Pente_douce_de_l’approche')||apron.getObjectByName('Pente douce de l’approche');
  const joints=apron.getObjectByName('Joints_longitudinaux')||apron.getObjectByName('Joints longitudinaux');
  const walkable=[apronSurface,grade,joints].filter(Boolean);
  if(walkable.length!==3)throw Error('Surfaces du perron manquantes : '+walkable.length);
  valley.bindApron(walkable);
  const quayGuard=await loadGLB('v21-quai');quayGuard.name='V21 · Quai haut de l’échelle';valley.scene.add(quayGuard);

  const canyon=await loadGLB('v25-canyon');canyon.name='V25 · Canyon';valley.scene.add(canyon);
  const canyon26=await loadGLB('v26-canyon');canyon26.name='V26 · Reliefs du canyon';valley.scene.add(canyon26);
  const canyon27=await loadGLB('v27-canyon');canyon27.name='V27 · Roche de proximité';valley.scene.add(canyon27);
  const canyon28=await loadGLB('v28-canyon');canyon28.name='V28 · Reliefs raccordés';valley.scene.add(canyon28);
  const exterior29=await loadGLB('v29-exterior');exterior29.name='V29 · Entrée extérieure';valley.scene.add(exterior29);
  const exterior30=await loadGLB('v30-exterior');exterior30.name='V30 · Toiture et façade';valley.scene.add(exterior30);
  const exterior31=await loadGLB('v31-exterior');exterior31.name='V31 · Finitions extérieures';valley.scene.add(exterior31);
  const exterior32=await loadGLB('v32-exterior');exterior32.name='V32 · Parcours extérieur';valley.scene.add(exterior32);
  const exterior33=await loadGLB('v33-exterior');exterior33.name='V33 · Parcours extérieur';valley.scene.add(exterior33);
  const exterior34=await loadGLB('v34-exterior');exterior34.name='V34 · Parcours extérieur';valley.scene.add(exterior34);
  const exterior35=await loadGLB('v35-exterior');exterior35.name='V35 · Parcours extérieur';valley.scene.add(exterior35);
  const exterior38=await loadGLB('v38-exterior');exterior38.name='V38 · Corrections extérieures';valley.scene.add(exterior38);
  const exterior40=await loadGLB('v40-exterior');exterior40.name='V40 · Raccords extérieurs';valley.scene.add(exterior40);
  const exterior41=await loadGLB('v41-exterior');exterior41.name='V41 · Raccords extérieurs';valley.scene.add(exterior41);
  const exterior44=await loadGLB('v44-exterior');exterior44.name='V44 · Finitions extérieures';valley.scene.add(exterior44);
  const exterior46=await loadGLB('v46-exterior');exterior46.name='V46 · Finitions extérieures';valley.scene.add(exterior46);
  const exterior47=await loadGLB('v47-exterior');exterior47.name='V47 · Finitions extérieures';valley.scene.add(exterior47);
  const exterior48=await loadGLB('v48-exterior');exterior48.name='V48 · Finitions extérieures';valley.scene.add(exterior48);
  const exterior49=await loadGLB('v49-exterior');exterior49.name='V49 · Finitions extérieures';valley.scene.add(exterior49);
  const exterior50=await loadGLB('v50-exterior');exterior50.name='V50 · Finitions extérieures';valley.scene.add(exterior50);
  const outside=v37Materials.apply(valley.scene,'outdoor');
  v37MaterialStats={inside,outside,textureCount:v37Materials.textureCount};
  if(globalThis.__PW_QA__===true)globalThis.__PW37_MATERIAL_STATS__=v37MaterialStats;
  const root=valley.scene;root.name='Vallée nocturne / géométrie et détection';
  lighting=[scene.background,scene.fog];scene.background=root.background;scene.fog=root.fog;
  scene.add(root);scene.updateMatrixWorld(true);
  v39Optimization=optimizeStaticRender(T,scene,[...staticRoots,oldValley]);
  ceiling.invalidate();ceiling.prepare();if(globalThis.__PW_QA__===true)globalThis.__PW39_OPTIMIZATION__=v39Optimization;
  if(campaign&&params.get('resume')!=='0'&&choice!=='restart'&&mission.resumeSaved?.()){
    valley.deactivate?.();scene.background=lighting[0];scene.fog=lighting[1];valley.scene.traverse(o=>{if(o.isLight)o.visible=false;});yaw=0;ceiling.invalidate();hud.reset();nativeHUD();
  }
  choice='start';
  if(enemyControl?.prepareInitial){status.textContent='Préparation des unités de campagne…';await enemyControl.prepareInitial();}
  openRun();if(valley.active)sayNative('s0-0');
  if(!booted){booted=true;requestAnimationFrame(loop);}
 }catch(e){title.textContent='Chargement impossible';desc.textContent='Ouvre ce fichier dans un navigateur avec WebGL 2, pas dans l’aperçu ChatGPT/Fichiers.';status.textContent=e.message;console.error(e);}
 finally{loading=false;$('#launch').disabled=false;}
}
function updateCamera(){
 if(playerControl&&((!valley?.active)||valley.position.state==='walk')){
  playerControl.cameraPose({position:playerPosition(),yaw,pitch,obstacles:valley?.active?valley.cameraObstacles||[]:game.obstacles,aim});return;
 }
 if(valley?.active){valley.placeCamera(camera,yaw,pitch);return;}
 const p=game.player;camera.position.set(p.x,p.elevation+(p.crouched?1.12:1.66),p.z);
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true);
}
function nativeHUD(){
 const p=game.player,a=mission.objective,object=a.target;
 let hint=a.detail;
 if(mission.phase==='down'){
   if(p.elevation> -3.4)hint=sasOpening>.5?'Passer la porte du sas et suivre la rampe':'Ouvrir le sas de confinement';
   else if(p.elevation>-17.7)hint='Descendre jusqu’au palier bas';
   else hint='Entrer dans l’arène de Prime';
 }else if(mission.phase==='back'){
   hint=p.elevation<-3.7?'Suivre les bandeaux bleus vers le monte-charge':'Remonter avec le monte-charge 02';
 }
 let guidance=null;
 if(object){const d=Math.hypot(object.x-p.x,object.z-p.z,object.y-p.elevation);const bearing=(Math.atan2(object.x-p.x,p.z-object.z)+yaw)*180/Math.PI;
 guidance={route:'↑ '+Math.round(d)+' m',bearing,title:hint};}
 hud.update(game);hud.setObjective({label:'CHAPITRE 20 · '+a.label,detail:hint,guided:!!guidance,guidance});hud.setContext(mission.nearInteraction()?.label||'');
 bossUI.hidden=!mission.prime||mission.prime.phase===4;
 if(mission.prime){bossBar.value=mission.prime.hp;bossBar.max=mission.prime.maxHp;$('#boss-hint').textContent=mission.prime.hint;}
}
// Reuse existing preview objects and simple projectile meshes; never cap live gameplay counts.
const actorIds42=new Set(),boltIds42=new Set(),actorPool42=[],boltPool42=[];
const poolStats42={actorCreated:0,actorReused:0,boltCreated:0,boltReused:0};
function lend42(pool,geometry,material,kind){
 let m=pool.pop();if(m){poolStats42[kind+'Reused']++;m.material=material;m.visible=true;}
 else{m=new T.Mesh(geometry,material);poolStats42[kind+'Created']++;}
 return m;
}
function return42(m,pool,max){m.removeFromParent();m.visible=false;if(pool.length<max)pool.push(m);}
function syncActors(dt=0){
 const es=actorIds42,bs=boltIds42;es.clear();bs.clear();
 if(enemyControl)enemyControl.sync?.(dt);
 else for(const x of game.enemies){if(x.hp<=0)continue;es.add(x.id);let m=actors.get(x.id);if(!m){m=lend42(actorPool42,mobgeo,mobmat,'actor');actors.set(x.id,m);scene.add(m);}
  m.position.set(x.x,(x.elevation??0)+.76,x.z);}
 for(const [id,m] of actors)if(!es.has(id)){return42(m,actorPool42,24);actors.delete(id);}
 if(!combatFX)for(const x of game.bullets){bs.add(x.id);let m=bolts.get(x.id);if(!m){m=lend42(boltPool42,dataObj,x.hostile?hostile:selected==='lylu'?blue:pink,'bolt');bolts.set(x.id,m);scene.add(m);}m.position.set(x.x,x.y,x.z);}
 for(const [id,m] of bolts)if(!bs.has(id)){return42(m,boltPool42,96);bolts.delete(id);}
}
function loop(ms){
 requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,last?(ms-last)/1000:0));last=ms;
 if(!renderer||!game||loading)return;
 if(film||filmOpening){
   if(!film)return;
   const f=film.tick(dt,Math.max(1,surface.clientWidth)/Math.max(1,surface.clientHeight));filmMusic?.setScreenMusic?.(f.music?'gameplay':'paused',20,undefined,{game,finale:true});
   renderer.render(f.scene,f.camera);if(f.ended)closeFinalFilm();return;
 }
 let playerPosed=false;
 if(active()&&!hud.isOpen){
  clock+=dt;const ctrl=input.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),t=touch?.state||{};
  if(ctrl.pause){modal('paused','Pause','Reprends la partie quand tu veux.');return;}
  yaw-=((ctrl.lookX||0)+(t.lookX||0))*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+(touch?.step(dt)||0)*TOUCH_LOOK_HOLD;
  pitch=T.MathUtils.clamp(pitch-((ctrl.lookY||0)+(t.lookY||0))*1.35*dt-(t.lookDY||0)*TOUCH_LOOK_PITCH,-1.15,1.15);
  t.lookDX=t.lookDY=0;const x=(ctrl.moveX||0)+(t.x||0),z=(ctrl.moveZ||0)+(t.z||0);
  const sprint=ctrl.sprint||t.sprint||sprintTouch;lastViewState={moving:Math.abs(x)+Math.abs(z)>.12,sprint,fire:press||ctrl.fire,aim:aim||ctrl.aim||t.aim};
  if(valley?.active){
   playerControl?.clearCover();
   if(useQueued||ctrl.interact)valley.interact();
   valley.tick(dt,{x,z,yaw,sprint,crouchToggle:crouchQueued||ctrl.crouchToggle,jump:campaign&&(ctrl.jumpPressed||jumpQueued),jumpHeld:campaign&&(ctrl.jump||t.jump),doubleJump:game.player.doubleJumpEnabled,jetpack:game.player.jetpackEnabled,jetpackDuration:game.player.jetpackDuration});
   if(valley.active){
    const vp=valley.position;Object.assign(game.player,{x:vp.x,z:vp.z,elevation:vp.y,crouched:!!vp.crouched,grounded:vp.grounded!==false,verticalSpeed:vp.verticalSpeed||0,yaw});game.time+=dt;game.cooldown=Math.max(0,game.cooldown-dt);
    if((reloadQueued||ctrl.reload||game.ammo[game.weaponIndex]<=0)&&game.reloadRemaining<=0)game.reload();
    if(game.reloadRemaining>0){game.reloadRemaining=Math.max(0,game.reloadRemaining-dt);if(game.reloadRemaining===0)game.refillWeapon();}
    if(ctrl.next)game.cycleWeapon();
    const held=press||ctrl.fire;
    if(campaign){
     const ray=aimFromCamera();game.aimingPrecision=!!(aim||ctrl.aim||t.aim);
     game.trigger(held,dt,ray.origin,ray.direction);if(chargeQueued||ctrl.charge){game.throwCharge(ray.origin,ray.direction);}valley.tickCharges?.(game,dt);
     const shots=game.bullets.splice(0);for(const b of shots){const d=new T.Vector3(b.vx,b.vy,b.vz).normalize();if(d.lengthSq()>0)valley.shoot({x:b.x,y:b.y,z:b.z},d,selected==='lylu'?0x71d2ff:0xff68ae,b.damage||24,74,b);}
     if((meleeQueued||ctrl.melee)&&game.time>=game.meleeReadyAt){if(valley.melee?.(ray.origin,ray.direction)){game.meleeReadyAt=game.time+.55;game.event('melee-start',{kind:'butt'});}}
     enemyControl?.syncValley?.(dt);syncShotSounds();
    }else if(held&&game.cooldown<=0&&!game.reloadRemaining&&!game.weapon.melee&&game.ammo[game.weaponIndex]>0){
     const ray=aimFromCamera();
     if(valley.shoot(ray.origin,ray.direction,selected==='lylu'?0x71d2ff:0xff68ae,game.weapon.damage||24)){game.ammo[game.weaponIndex]--;game.cooldown=game.weapon.interval;}
    }
    const fov=aim||ctrl.aim||t.aim?48:67;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
   }
  }else{
   if(useQueued||ctrl.interact)mission.interact();
   enemyControl?.update?.(mission.phase,dt);
   if(reloadQueued||ctrl.reload){game.reload();}
   const riding=mission.updatePrimeLift(dt);
   if(ctrl.next)game.cycleWeapon();
   game.aimingPrecision=!!(aim||ctrl.aim||t.aim);
   const fov=aim||ctrl.aim||t.aim?48:67;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
   zoneGates.advance(game.player,dt);
   game.nextWave=Infinity;game.toSpawn=0;
   const jump=!riding&&(ctrl.jump||t.jump||jumpQueued),firing=press||ctrl.fire;
   const coverMove=playerControl?.stepCover({dt,x,z,yaw,allow:!riding&&game.grapple?.phase==='idle',jump,aim:game.aimingPrecision||firing});
   if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
   game.step(dt,{coverMove,x:riding?0:x,z:riding?0:z,yaw,sprint:!coverMove&&sprint,crouchToggle:!riding&&(crouchQueued||ctrl.crouchToggle),touchMoving:!!(t.x||t.z),gamepadMoving:ctrl.gamepadMoving,jump,jumpPressed:!riding&&(ctrl.jumpPressed||jumpQueued)});
   if(coverMove){
    updateCamera();
    playerControl.update({yaw,pitch,dt,weaponIndex:game.weaponIndex,active:true,...lastViewState,moving:coverMove.moving,sprint:false});
    playerPosed=true;
   }
   const ray=aimFromCamera();
   if(!riding&&(chargeQueued||ctrl.charge))game.throwCharge(ray.origin,ray.direction);
   if(!riding&&(meleeQueued||ctrl.melee))game.melee();
   const origin=coverMove?ray.origin:triggerOrigin.copy(ray.origin).addScaledVector(ray.direction,.21);
   game.trigger(!riding&&firing,dt,origin,ray.direction);
   mission.update();art.update(clock,dt);refreshPrimeSigns?.(mission.phase,mission.prime?.phase,mission.primeArena.state,sasOpening>0.5);
   if(distributionLamp&&distributionLamp.userData.verified!==mission.distributionVerified){
    distributionLamp.userData.verified=mission.distributionVerified;const c=mission.distributionVerified?0x4bdd82:0xffa05b;
    distributionLamp.material.color.setHex(c);distributionLamp.material.emissive.setHex(c);
   }
   primeArt.update(mission.prime,game.time,mission.primeArena,game.player);syncLift?.();
   if(sasDoor)for(let i=0;i<2;i++){const m=sasDoor[i],x=(i?1:-1)*(1.1+2.10*sasOpening);m.position.x+=(x-m.position.x)*Math.min(1,dt*11);}
   if(game.state==='lost'||game.state==='over'||game.player.hp<=0)modal('down','Dernier point de reprise','Réessaie le passage depuis ton dernier point de contrôle.');
   syncActors(dt);syncShotSounds();
  }
  useQueued=reloadQueued=jumpQueued=crouchQueued=chargeQueued=meleeQueued=false;
  if(clock>=noticeUntil)banner.textContent='';tickNarrative(dt);
 }else playerControl?.clearCover();
 if(!paused){
  if(valley?.active){hud.root.dataset.m20Approach='true';valley.updateHUD(hud,selected,yaw,game);}
  else{delete hud.root.dataset.m20Approach;nativeHUD();}
 }
 updateCamera();
 if(combatFX&&active())combatFX.update(valley?.active?Object.assign(Object.create(game),{bullets:valley.fxBullets?.()||[]}):game,dt,camera);if(armorFX&&active())armorFX.update(game,dt);
 if(campaign&&!valley?.active&&mission.companionAbsent){hud.setCompanionAvailable(false);}else if(campaign)hud.setCompanionAvailable(true);
 if(!playerPosed&&playerControl)playerControl.update({position:playerPosition(),yaw,pitch,dt,weaponIndex:game.weaponIndex,active:active(),obstacles:valley?.active?valley.cameraObstacles||[]:game.obstacles,...(lastViewState||{})});
 if(mission?.companionAbsent&&playerControl?.companion?.root)playerControl.companion.root.visible=false;
 const w=surface.clientWidth,h=surface.clientHeight;
 if(w!==sizeX||h!==sizeY){sizeX=w;sizeY=h;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}
 updateDawn();updateLocalLights(camera.position);
 opticalHalo?.update(camera);
 v39Optimization?.cull(camera,{shadows:!!renderer.shadowMap?.enabled||!!renderer.xr?.isPresenting});
 renderer.render(scene,camera);
 performanceMeter??=makePerformanceMeter(renderer,new URLSearchParams(location.search).get('perf')==='1');
 performanceMeter.frame(ms,!paused,valley?.active?'vallée':mission.phase,v39Optimization?.lastCull);
}
$('#launch').onclick=()=>{
 if(pauseMode==='down'&&game){enemyControl?.reset?.();if(valley?.active)valley.restart(false);else mission.restoreCheckpoint();openRun();return;}
 if(pauseMode==='paused'&&game){openRun();return;}
 void startNew();
};
$('#reset').onclick=()=>{choice='restart';mission?.clearSaved?.();modal('welcome','Convergence','Repartir depuis le premier pas dans la vallée.');};
if(campaign){$('#home-link').onclick=()=>location.assign(hideoutURL({characterId:selected,level:20}));$('#epilogue-close').onclick=closeFinalFilm;$('#epilogue-replay').onclick=playFinalFilm;$('#view-toggle').onclick=toggleView;}
$('#pause').onclick=()=>{if(active())modal('paused','Pause','Reprends la partie quand tu veux.')};
let mouse=null;
surface.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2&&active())aim=true;});
surface.onpointerdown=e=>{if(e.pointerType!=='mouse'||!active()||hud?.isOpen)return;mouse=[e.clientX,e.clientY];surface.setPointerCapture(e.pointerId);if(e.button===0)press=true;};
surface.onpointermove=e=>{if(!mouse||e.pointerType!=='mouse'||!active())return;yaw-=(e.clientX-mouse[0])*.0036;pitch=T.MathUtils.clamp(pitch-(e.clientY-mouse[1])*.0032,-1.15,1.15);mouse=[e.clientX,e.clientY];};
surface.onpointerup=surface.onpointercancel=()=>{mouse=null;press=false;aim=false;};surface.oncontextmenu=e=>e.preventDefault();
const binds=new Set(['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space']);
addEventListener('keydown',e=>{if(e.code==='Escape'&&film){closeFinalFilm();return;}if(!active()||e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)return;
 if(binds.has(e.code)){keys.add(e.code);e.preventDefault();}
 if(e.code==='KeyL'){toggleLamp();return;}if(e.code==='KeyV'){toggleView();return;}
 if(e.code==='Escape'&&film){closeFinalFilm();return;}if(e.code==='Escape'&&!hud.isOpen){modal('paused','Pause','Reprends la partie quand tu veux.');return;}
 if(e.repeat)return;if(e.code==='KeyF')useQueued=true;
 if(/^Digit[1-8]$/.test(e.code))game.selectWeapon(Number(e.code.slice(-1))-1);if(e.code==='KeyE')game.cycleWeapon();if(e.code==='KeyR')reloadQueued=true;if(e.code==='KeyC')crouchQueued=true;if(e.code==='KeyB')chargeQueued=true;if(e.code==='KeyX')meleeQueued=true;if(e.code==='KeyH'&&!valley?.active)game.toggleProjectedShield();if(e.code==='Space'||e.code==='KeyJ')jumpQueued=true;
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();press=false;mouse=null;touch?.reset();});
$('#launch').disabled=false;
if(campaign){$('#pick').value=selected;document.documentElement.dataset.universe=selected==='lylu'?'blue':'pink';if(!globalThis.__PW_QA__&&params.get('manual')!=='1')void startNew();}
if(globalThis.__PW_QA__===true)globalThis.__PW20_TEST__={syncActorPoolTest(){syncActors(0);},get poolStats42(){return {...poolStats42,actorReserve:actorPool42.length,boltReserve:boltPool42.length,actorLive:actors.size,boltLive:bolts.size};},get scene(){return scene;},get game(){return game;},get mission(){return mission;},get valley(){return valley;},get zoneGates(){return zoneGates;},get lift(){return lift;},get hud(){return hud;},get camera(){return camera;},get dawnAmount(){return dawnAmount;},startNew,loop,inputForTest(o={}){press=!!o.fire;aim=!!o.aim;jumpQueued=!!o.jump;chargeQueued=!!o.charge;meleeQueued=!!o.melee;}};
