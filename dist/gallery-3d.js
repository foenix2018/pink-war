import {installPWColorGrade} from './pw-color-grade.js';
import {showMissionInterruption,dismissMissionInterruption} from './mission-outcome.js';
import {menuPadRegister} from './menu-pad-navigation.js';
import {OT01_CODE,canonicalOT01Name} from './ot01-identity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {installRenderBudget} from './render-budget.js?v=fluidite-tous-1';
import {parseGalleryOutfit,GALLERY_ENCOUNTERS,canonicalRempartGalleryName} from './gallery-collection.js';
import {createRempartGalleryDemo} from './gallery-rempart.js';
import {shadowOverlay} from './shadow-reach-policy.js';
import {installShadowReach} from './shadow-reach.js';
import {watchShadowMode,shadowsEnabled,shadowAppearance} from './shadow-options.js';
import {applyWorldShadows} from './world-shadows.js';
import {orbitFrame,perspectiveFrame,orthographicFrame} from './gallery-framing.js?v=1';
import {galleryARMode,createGalleryQuestAR} from './gallery-quest-ar.js';
// Galerie Pink Wars — aperçu NATIF des objets du moteur, sans proxy ni modèle factice.
// La prévisualisation ne dépend pas des CDN d'export glTF/AR.
import * as T from './vendor/three.webgpu.min.js';
import {WebGPURenderer} from './vendor/three.webgpu.min.js';

const $ = id => document.getElementById(id);
const canvas = $('native-model'), viewer = $('viewer'), status = $('viewer-message');
const arButton = $('ar-launch'), modelViewer = $('model');
const gallerySafe=new URLSearchParams(location.search).get('safe')==='1';
const galleryProfile={...graphicsProfile(navigator,gallerySafe?'low':'high',true),preserveFrameEffects:true};
const renderer = new WebGPURenderer({canvas, antialias: galleryProfile.antialias, alpha: false, forceWebGL:true});
const rendererReady=renderer.init().then(()=>{installPWColorGrade(renderer,{three:T});installShadowReach(renderer);installRenderBudget(renderer,galleryProfile);});
const galleryBuildVersion='armurerie-gold-optics-20261228';
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
const scene=new T.Scene();scene.background=new T.Color(0x101724);
const camera=new T.PerspectiveCamera(42,1,.025,100);
scene.add(new T.HemisphereLight(0xe9edff,0x18202c,1.65));
const key=new T.DirectionalLight(0xffdeef,2.65);key.position.set(-3,5,4);scene.add(key);
const fill=new T.DirectionalLight(0x7bb9ff,1.15);fill.position.set(4,2,-3);scene.add(fill);
const rim=new T.DirectionalLight(0xff70bd,1.7);rim.position.set(2,4,5);scene.add(rim);
// The playable rigs face -Z. Light their fronts for inspection instead of
// letting the ambient fill turn all the straps and carbon into silhouettes.
const inspectionKey=new T.DirectionalLight(0xffeee0,2.25);inspectionKey.position.set(-2.2,3.8,-5);scene.add(inspectionKey);
const inspectionFill=new T.DirectionalLight(0xd0e6ff,1.15);inspectionFill.position.set(3.2,1.9,-4);scene.add(inspectionFill);
const base=new T.Mesh(new T.CylinderGeometry(.78,.87,.085,48),new T.MeshStandardMaterial({color:0x253040,metalness:.55,roughness:.5}));
base.position.y=-1.13;scene.add(base);
const baseRim=new T.Mesh(new T.TorusGeometry(.807,.009,7,48),new T.MeshBasicMaterial({color:0xf48ac7}));
baseRim.rotation.x=-Math.PI/2;baseRim.position.y=-1.083;scene.add(baseRim);
const contactShadow=new T.Mesh(new T.CircleGeometry(.68,32),new T.MeshBasicMaterial({color:0x020710,opacity:.42,transparent:true,depthWrite:false}));
contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=-1.084;shadowOverlay(contactShadow.material);scene.add(contactShadow);
rendererReady.then(()=>{
 renderer.shadowMap.type=T.PCFShadowMap;
 key.shadow.mapSize.set(512,512);key.shadow.camera.near=.2;key.shadow.camera.far=14;
 Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6});key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=.013;base.receiveShadow=true;
 watchShadowMode(()=>{
  key.castShadow=renderer.shadowMap.enabled=shadowsEnabled();
  const {intensity,radius,contact}=shadowAppearance();key.shadow.intensity=intensity;key.shadow.radius=radius;
  contactShadow.visible=shadowsEnabled();contactShadow.material.opacity=Math.min(.60,.24*contact);
  modelViewer?.setAttribute('shadow-intensity',String(shadowsEnabled()?intensity:0));
 });
}).catch(()=>{});
const grid=new T.GridHelper(3,12,0x6d8ab0,0x314057);grid.position.y=-1.085;grid.material.opacity=.20;grid.material.transparent=true;scene.add(grid);
const pivot=new T.Group();scene.add(pivot);
const palette=(profile)=>({
 steel:new T.MeshStandardMaterial({color:profile?.armor.steel??0x89929c,metalness:.84,roughness:.36}),
 dark:new T.MeshStandardMaterial({color:profile?.armor.dark??0x1b2029,metalness:.55,roughness:.48}),
 armor:new T.MeshStandardMaterial({color:profile?.armor.rose??0xe52d83,metalness:.72,roughness:.38}),
 armorLight:new T.MeshStandardMaterial({color:profile?.armor.pearl??0xf2dfe9,metalness:.7,roughness:.33}),
 rose:new T.MeshStandardMaterial({color:profile?.armor.rose??0xe52d83,metalness:.65,roughness:.32}),
 cyan:new T.MeshStandardMaterial({color:0x67dff0,metalness:.3,roughness:.3}),
 pale:new T.MeshStandardMaterial({color:0xe8eaf1,metalness:.25,roughness:.4}),
 violet:new T.MeshStandardMaterial({color:0x9870cf,metalness:.5,roughness:.4}),
 monster:new T.MeshStandardMaterial({color:0x4d5861,metalness:.5,roughness:.5})
});
const armoryPalette=palette();
let arPoseLocked=false;
const companionControls=$('companion-voice-controls'),companionStatus=$('companion-voice-status'),rempartControls=$('rempart-controls'),rempartFire=$('rempart-fire');
let rempartFallback=null;
function clearRempartFallback(){if(rempartFallback){rempartFallback.remove();rempartFallback=null;$('rotation').disabled=false;$('reset-view').disabled=false;}}
function showRempartFallback(name){
 if(name!=='B-11'&&name!=='GARDIEN DE PORTIQUE BS01')return false;
 clearRempartFallback();showRempartControls(null);canvas.hidden=true;modelViewer.hidden=true;
 const frame=document.createElement('iframe');frame.title='Rempart B-11 — aperçu 3D compatible';frame.className='rempart-gallery-fallback';frame.src='./rempart.html?gallery=1'+(name==='B-11'?'':'&elite=1');$('model-stage').append(frame);rempartFallback=frame;
 $('rotation').disabled=true;$('reset-view').disabled=true;arButton.disabled=true;
 setStatus('Rempart B-11 · mode 3D compatible · utilise les commandes du modèle, dont Tir. AR indisponible sans rendu natif.');return true;
}
function showRempartControls(active){if(rempartControls)rempartControls.hidden=!active?.rempart;if(rempartFire){rempartFire.textContent=active?.isFiring?.()?'■ ARRÊTER LE TIR':'▶ TESTER LE CANON';rempartFire.setAttribute('aria-pressed',String(!!active?.isFiring?.()));}}
let companionAudio=null;
let item=null, requestId=0, running=false, autoRotate=true, bearing=.48, elevation=.18, zoom=1, previousTime=0, exportUrls=[], arReady=false;
menuPadRegister(viewer,{back:()=>$('viewer-close').click(),frame:(pad,dt)=>{
 if(!item||questAR?.active||viewer.hidden||canvas.hidden)return;
 const x=Math.abs(pad.axes?.[2])>.2?pad.axes[2]:0,y=Math.abs(pad.axes?.[3])>.2?pad.axes[3]:0;
 const z=(pad.buttons?.[6]?.value||0)-(pad.buttons?.[7]?.value||0);
 if(x||y||Math.abs(z)>.2){autoRotate=false;$('rotation').textContent='⟳ ROTATION AUTO : OFF';bearing-=x*1.6*dt;elevation=Math.max(-1.25,Math.min(1.25,elevation-y*1.25*dt));zoom=Math.max(.62,Math.min(2.5,zoom*Math.exp(z*dt)));}
}});

let lastCanvasWidth=0,lastCanvasHeight=0,lastPixelRatio=0,renderPending=false,groundTick=0,frameFailure=false;
let nativeGalleryFailure=null;
function galleryRetryURL(name,safe=false){const url=new URL(location.href);if(name)url.searchParams.set('model',name);if(safe){url.searchParams.set('safe','1');url.searchParams.set('renderer','webgl');}return url.href;}
function showGalleryInterruption(error,{name=item?.name||window.galleryPendingName,hard=false,ar=false}={}){
 if(hard)nativeGalleryFailure=error;
 frameFailure=true;running=false;arButton.disabled=true;item?.stopSpeaking?.();
 item?.setFiring?.(false);
 if(viewer.hidden)return;
 const characterId=/LYLU|CAR-14/i.test(name||'')?'lylu':'ghju';
 setStatus('Aperçu 3D interrompu. Les fiches restent accessibles.');
 showMissionInterruption({error,mission:'gallery',characterId,checkpoint:false,
  description:ar?'La vue en réalité augmentée a été interrompue. Le catalogue et le modèle 3D restent disponibles.':'Le moteur n’a pas pu afficher ce modèle. Les fiches de la galerie restent accessibles.',
  reloadLabel:ar?'Revenir à l’aperçu 3D':'Recharger l’aperçu',safeReloadLabel:'Rouvrir en mode léger',homeLabel:'Retour à la galerie',
  onReload:()=>{if(ar&&!nativeGalleryFailure){frameFailure=false;arButton.disabled=false;startDraw();}else location.replace(galleryRetryURL(name));},
  onSafeReload:()=>location.replace(galleryRetryURL(name,true)),onHome:()=>$('viewer-close').click()});
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();showGalleryInterruption(Error('Contexte WebGL perdu'),{hard:true});});
renderer.onDeviceLost=info=>showGalleryInterruption(Error(info?.message||'Périphérique graphique interrompu'),{hard:true});

const tabletOrMobile=/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent);
const previewRatioCap=gallerySafe?.8:tabletOrMobile?1.22:1.5;
const weaponNames={'VX-9':0,'NEXUS V9':1,'ARES X9':2,'THORN':3,'NOVA':4,'ÉCLIPSE-01':5,'AURORA':5,'M–12':6,'VX-9 DUO':7,'VORTEX AR-7':8,'VOLTIS IEM':9,'SILEX–40 VESPER':10};
const enemyForms={'SP-09':'sp09',[OT01_CODE]:'spectre','B-11':'bulwark','SY-05':'synth','P-07':'stalker','PO-07':'stalker','BR-11':'brute','TR-15':'listener','RPT-17':'scuttler','S-19':'probe'};
const surfaceMat=color=>new T.MeshStandardMaterial({color,metalness:.52,roughness:.47});
function clearExports(){for(const u of exportUrls)URL.revokeObjectURL(u);exportUrls=[];}
function setStatus(message){status.textContent=message;}
let arMode=galleryARMode(navigator,false),questAR=null,arCheckPending=false;
if(arMode!=='quick-look'&&navigator.xr?.isSessionSupported){
 arCheckPending=true;
 Promise.resolve().then(()=>navigator.xr.isSessionSupported('immersive-ar')).then(async supported=>{
  if(!supported)return;
  const {WebGLRenderer}=await import('./vendor/three.module.min.js');
  questAR=createGalleryQuestAR(T,WebGLRenderer,{
   status:setStatus,
   onEnd:()=>{if(item&&!viewer.hidden){arButton.disabled=false;setStatus(questAR.instructions);startDraw();}},
   onFailure:error=>showGalleryInterruption(error,{ar:true})
  });
  arMode='webxr';
 }).catch(()=>{}).finally(()=>{
  arCheckPending=false;
  if(item&&!viewer.hidden){
   if(arMode==='webxr'){arButton.textContent='AR · PLACER DANS MA PIÈCE';arButton.disabled=false;}
   else if(arMode==='quest-unavailable')setStatus('Réalité mixte indisponible : ouvre le jeu dans Meta Quest Browser et vérifie que le passthrough est activé.');
  }
 });
}

const extraNames=new Set(['LE-0','ZOZ-0','NOX-1','GHJU · CIVIL','LYLU · CIVIL',...GALLERY_ENCOUNTERS.map(e=>e.name)]);
async function actualObject(name){
 name=canonicalRempartGalleryName(canonicalOT01Name(name));
 const outfit=parseGalleryOutfit(name);
 if(outfit||name==='GHJU'||name==='LYLU'){
  const hero=outfit?.hero??name;
  const [{characterForId},{createCharacterKit,createSoldier},{createSurfaceDetails},{buildGun},{installShadowUnit,applyShadowMaterials}] = await Promise.all([
   import('./characters.js'),import('./soldier.js'),import('./surfaces.js'),import('./weapons.js'),import('./shadow-unit-game.js')]);
  const profile=characterForId(hero.toLowerCase());
  const emblem=new T.Texture(),kit=createCharacterKit(emblem,createSurfaceDetails()),mats=palette(profile);
  if(typeof kit.setPalette==='function')kit.setPalette(profile.armor);
  const soldier=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const flash=new T.Object3D();parent.add(flash);return flash;}}),profile);
  applyShadowMaterials(kit,profile);
  installShadowUnit(soldier,profile);
  soldier.root.scale.setScalar(soldier.heightScale);
  soldier.setWeapon(hero==='GHJU'?7:0);
  soldier.setLevel(outfit?.level??1);
  const flight={preview:true,unarmed:!!outfit};
  const animate=(t,dt)=>soldier.animate(t,false,0,0,0,dt,flight);
  animate(0,.016);
  if(outfit){
   const parts=soldier.shadowUnit;
   const pending=outfit.level===7?[parts.astra.ready,parts.airBoots.ready]:outfit.level===6?[parts.ultimate.ready,parts.arm?.ready]:[parts.combat.ready,parts.helmet.faceReady];
   let timer;
   try{await Promise.race([Promise.allSettled(pending.filter(Boolean)),new Promise(resolve=>{timer=setTimeout(resolve,9000);})]);}
   finally{clearTimeout(timer);}
   const exact=outfit.level===7?parts.astra.visible:outfit.level===6?parts.ultimate.visible:parts.combat.visible;
   if(!exact){soldier.dispose();emblem.dispose();throw Error('Les pièces du modèle en jeu sont momentanément indisponibles. Réessaie.');}
   animate(.12,.016);
  }
  return {root:soldier.root,animate,front:true,outfit,source:outfit?'Armure portée dans le jeu · '+outfit.name:'Rig et armure Shadow Unit du jeu',
   soldier,kit,dispose(){soldier.root.removeFromParent();soldier.dispose();emblem.dispose();}};
 }
 if(extraNames.has(name)){
  const {nativeGalleryExtra}=await import('./gallery-native-models.js?v=rx2-framing-refuge-1');
  const entry=await nativeGalleryExtra(T,name,{low:tabletOrMobile});if(entry)return entry;
 }
 if(name==='GAB-1'||name==='CAR-14'){
  const {createAICompanion}=await import('./ai-companions.js');
  const actor=createAICompanion(T,scene,name==='GAB-1'?'ghju':'lylu');
  actor.root.removeFromParent();
  actor.root.position.set(0,0,0);
  return {root:actor.root,animate:(t,dt)=>actor.preview(dt),source:'Sphère IA articulée du jeu · '+(name==='GAB-1'?'quatre coques de protection / projection optique émotionnelle rose':'six panneaux offensifs / projection optique émotionnelle bleue'),say:(mood,options)=>actor.say(mood,options),stopSpeaking:()=>actor.stopSpeaking(),voiceState:()=>actor.snapshot().communication,dispose:()=>actor.dispose()};
 }
 if(name==='REC-01'){
  const {createReco1}=await import('./reco1.js');
  const root=createReco1({detail:tabletOrMobile?'low':'high'});
  return {root,cameraFront:true,animate:(t)=>root.userData.animate?.(t,0,false,{},t),source:'REC-01 · Reconnaissance blindée V11',dispose:()=>root.userData.dispose()};
 }
 if(name==='SE-04'){
  const {createSE04}=await import('./se04-sentinel-v3.js');
  const root=createSE04();await root.userData.ready;
  return {root,animate:t=>root.userData.preview(t),source:'SE-04 · Sentinel lourd V3, 4,40 m, 7 animations du GLB',dispose:()=>root.userData.dispose()};
 }
 if(name==='SE-03'){
  const {createSentinel,loadSE03}=await import('./sentinel-mk9.js?v=se03-blender-1');await loadSE03().catch(()=>{});
  const actor=createSentinel(T,scene,{health:1200});
  actor.root.removeFromParent();
  return {root:actor.root,animate:(t,dt)=>actor.preview(t,dt),
    front:true,source:'SE-03 · Sentinel, modèle Blender d’après la planche, 4,40 m, 6 animations',dispose:()=>actor.dispose()};
 }
 if(name==='SP-09'){
  const {createSP09}=await import('./sp09.js');
  const root=createSP09({detail:tabletOrMobile?'low':'high'});
  if(!await root.userData.ready){root.userData.dispose();throw Error('Modèle SP-09 indisponible. Réessaie.');}
  return {root,front:true,source:'SP-09 · Spectre • 2 m • 52 os • veille',glb:root.userData.asset,
   animate:t=>root.userData.animate(t),dispose:root.userData.dispose};
 }
 const eliteBoss=GALLERY_ENCOUNTERS.find(e=>e.name===name&&e.form);
 if(eliteBoss){
  // Boss de campagne à châssis de série : même fabrique et même gabarit d'élite que dans les chapitres.
  const {createEnemyFactory}=await import('./enemies.js?v=rempart-b11-v3');
  const root=createEnemyFactory(palette(),{detail:['brute','bulwark'].includes(eliteBoss.form)&&tabletOrMobile?'low':'high'}).create(true,true,eliteBoss.form);
  const source=name+' · '+eliteBoss.model+' · châssis réel du jeu';
  if(eliteBoss.form==='bulwark')return createRempartGalleryDemo(root,{elite:true,source:name+' · Rempart B-11 d’élite · huit tubes rotatifs'});
  if(eliteBoss.form==='brute'){
   await root.userData.ready;
   return {root,front:true,source,animate:t=>root.userData.animate(t,0,false,{},t),dispose:()=>{root.removeFromParent();root.userData.disposeBR11?.();}};
  }
  return {root,source,animate:t=>root.userData.animate?.(t,0,false,{},t)};
 }
 if(Object.hasOwn(enemyForms,name)){
  const {createEnemyFactory}=await import('./enemies.js?v=rempart-b11-v3');
  const mats=palette();
  if(name==='S-19')(await import('./probe-s19-v3.js')).preferFullS19();
  const form=enemyForms[name],root=createEnemyFactory(mats,{detail:(form==='brute'||form==='spectre'||form==='listener'||form==='synth'||form==='bulwark')&&tabletOrMobile?'low':'high'}).create(false,true,form);
  if(form==='brute'){
   const loaded=await root.userData.ready;
   const source=loaded?'BR-11 · Brute · siège lourd · 2,70 m · marteau hydraulique':'BR-11 · châssis de secours V3';
   return {root,front:true,source,animate:t=>root.userData.animate(t,0,false,{},t),
    dispose:()=>{root.removeFromParent();root.userData.disposeBR11?.();}};
  }
  if(form==='spectre')return {root,front:true,source:OT01_CODE+' · Ombre traqueuse · chasseur de proximité',animate:t=>root.userData.animate(t,0,false,{},t)};
  if(form==='listener')return {root,front:true,source:'TR-15 · Traqueur · unité acoustique',animate:t=>root.userData.animate(t,0,false,{ranged:true},t)};
  if(form==='bulwark')return createRempartGalleryDemo(root);
  if(form==='synth')return {root,front:true,source:'SY-05 · Synthétique · androïde tactique N-08',animate:t=>root.userData.animate(t,0,false,{ranged:true},t)};
  if(form==='stalker')return {root,front:true,source:'P-07 · Poursuivant · infanterie légère d’ORDRE',animate:t=>root.userData.animate(t,0,false,{},t)};
  if(form==='probe'){
   // The game mounts the Blender shell asynchronously. A thumbnail must not
   // cache the temporary native rig or size its camera against that old shape.
   const loaded=await root.userData.s19V3?.ready===true;
   return {root,front:true,probeReady:loaded,
    source:loaded?'S‑19 · modèle Blender V3 du jeu · vol stabilisé':'S‑19 · modèle de secours (V3 indisponible)',
    animate:t=>root.userData.animate?.(t,0,false,{yaw:root.rotation.y,motionX:Math.sin(t*.8)*2.4,motionZ:Math.cos(t*.8)*2.2},t)};
  }
  return {root,animate:t=>root.userData.animate?.(t,0,false,{},t),source:'Usine d’ennemis / châssis réel du jeu'};
 }
 if(Object.hasOwn(weaponNames,name)){
  const index=weaponNames[name];
  const [{WEAPON_FRAME},{replaceGoldModel}]=await Promise.all([import('./weapons.js'),import('./armory-gold.js')]);
  const model=new T.Group();model.name=name;model.userData.frame=WEAPON_FRAME[index];
  if(index===7){const right=new T.Group(),left=new T.Group();right.name='DUO right';left.name='DUO left';left.position.x=-.44;left.scale.x=-1;model.add(right,left);}

  const skin=await replaceGoldModel(model,index,WEAPON_FRAME[index],[...model.children],{gallery:true});
  if(index===5)return {root:model,source:'ÉCLIPSE-01 · Armurerie Gold Blender · lame rose de la planche validée'};
  return {root:model,source:'Armurerie Gold Blender · planche validée'};
 }
 throw Error('Aucun modèle 3D actif n’est associé à '+name);
}
function repairMissingMaterials(root){
 let repaired=0;let fallback=null;
 root.traverse(object=>{
  if(!object.isMesh&&!object.isSkinnedMesh&&!object.isLine&&!object.isPoints)return;
  if(!fallback)fallback=new T.MeshStandardMaterial({color:0x8994a5,metalness:.38,roughness:.6});
  if(Array.isArray(object.material)){
   object.material=object.material.map(m=>{if(m?.isMaterial)return m;repaired++;return fallback;});
   if(!object.material.length){object.material=fallback;repaired++;}
  }else if(!object.material?.isMaterial){object.material=fallback;repaired++;}
 });
 return repaired;
}
function visibleBounds(root,{freshSkin=false,cameraBounds=false}={}){
 const bounds=new T.Box3(),box=new T.Box3();
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{if((o.isMesh||o.isSkinnedMesh)&&o.geometry){
  if(cameraBounds&&[].concat(o.material||[]).length&&[].concat(o.material||[]).every(m=>m&&(m.visible===false||(m.transparent&&m.opacity<=.005))))return;
  box.makeEmpty();
  if(cameraBounds&&o.isInstancedMesh){if(freshSkin||!o.boundingBox)o.computeBoundingBox();if(o.boundingBox)box.copy(o.boundingBox).applyMatrix4(o.matrixWorld);}
  else if(o.isSkinnedMesh){if(freshSkin||!o.boundingBox)o.computeBoundingBox();if(o.boundingBox)box.copy(o.boundingBox).applyMatrix4(o.matrixWorld);}
  else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox)box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);}
  if(!box.isEmpty())bounds.union(box);
 }});
 return bounds;
}
function fitObject(root){
 if(!root?.traverse)throw Error('Le moteur ne fournit pas de scène 3D.');
 let meshes=0;root.traverse(o=>{if(o.isMesh||o.isSkinnedMesh)meshes++;});
 if(!meshes)throw Error('Aucun maillage réel dans le modèle.');
 root.updateMatrixWorld(true);
 // Invisible Gaby holograms must not shrink its default sphere on the pedestal.
 const hiddenHolo=root.getObjectByName?.('GAB-1 / optique vers projection')||root.getObjectByName?.('CAR-14 / optique vers projection');
 if(hiddenHolo&&hiddenHolo.parent)hiddenHolo.parent.remove(hiddenHolo);
 const bounds=visibleBounds(root,{freshSkin:true,cameraBounds:true});
 if(hiddenHolo)root.add(hiddenHolo);
 if(bounds.isEmpty())throw Error('Géométrie sans dimensions.');
 const extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const holder=new T.Group();holder.add(root);
 const max=Math.max(extent.x,extent.y,extent.z,.02);
 const scale=2.03/max;
 // Put the lowest point of the native model on the pedestal top (y=-1.0875), not at the viewer origin.
 holder.position.set(-center.x,-bounds.min.y+(-1.0875/scale),-center.z);
 applyWorldShadows(holder);pivot.add(holder);
 pivot.scale.setScalar(scale);
 pivot.position.y=0;
 return {meshes,frame:{min:{x:-extent.x*scale/2,y:-1.1725,z:-extent.z*scale/2},max:{x:extent.x*scale/2,y:-1.0875+extent.y*scale,z:extent.z*scale/2}}};
}
function draw(now){
 if(viewer.hidden||!item||questAR?.active){running=false;return;}
 const dt=Math.min(.05,(now-previousTime)/1000||.016);
 previousTime=now;
 const rect=canvas.getBoundingClientRect();
 if(rect.width>0&&rect.height>0){
  const width=Math.max(1,Math.floor(rect.width)),height=Math.max(1,Math.floor(rect.height));
  const dpr=renderPixelRatio(galleryProfile,Math.min(devicePixelRatio||1,previewRatioCap),width,height);
  if(width!==lastCanvasWidth||height!==lastCanvasHeight||dpr!==lastPixelRatio){
   renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);
   lastCanvasWidth=width;lastCanvasHeight=height;lastPixelRatio=dpr;
   camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  if(autoRotate)bearing+=dt*.40;
  try{if(!arPoseLocked)item.animate?.(now/1000,dt);
   if(item.name==='GAB-1'||item.name==='CAR-14'){
    const state=item.voiceState?.();
    if(state&&companionStatus)companionStatus.textContent=state.speaking?'MESSAGE · '+state.mood.toUpperCase():state.projection>.008?'RETOUR AU COMBAT · projection en retrait':'COMBAT · OPTIQUE SEULE';
   }
   // Ground every gallery entry on the same pedestal, including animated enemies and weapons.
   // Prefer anatomical foot bones for soldiers; other models use their visible geometry bounds.
   pivot.updateMatrixWorld(true);
   let contactY;
   if((++groundTick)%6===0&&item.soldier?.feet?.length){
    contactY=Math.min(...item.soldier.feet.map(foot=>foot.getWorldPosition(new T.Vector3()).y));
   }else if(groundTick%6===0){
    const animatedBounds=visibleBounds(item.root,{cameraBounds:true});
    if(!animatedBounds.isEmpty()){
     contactY=animatedBounds.min.y;
     // Grow the stable envelope only for physical moving parts; speaking holograms do not resize the sphere.
     if(!item.voiceState)for(const axis of ['x','y','z']){
      const shift=axis==='y'?pivot.position.y:0;
      item.frame.min[axis]=Math.min(item.frame.min[axis],animatedBounds.min[axis]-shift);
      item.frame.max[axis]=Math.max(item.frame.max[axis],animatedBounds.max[axis]-shift);
     }
    }
   }
   const pedestalTop=base.position.y+.085/2;
   if(Number.isFinite(contactY))pivot.position.y+=T.MathUtils.clamp(pedestalTop-contactY,-.12,.12);
   const options={aspect:camera.aspect,fov:camera.fov,bearing,elevation,padding:1.13};
   const frame=autoRotate?orbitFrame(item.frame,options):perspectiveFrame(item.frame,options);
   const target=frame.center,distance=frame.distance*zoom;
   const ty=target.y+pivot.position.y;
   camera.position.set(target.x+distance*Math.sin(bearing)*Math.cos(elevation),ty+distance*Math.sin(elevation),target.z+distance*Math.cos(bearing)*Math.cos(elevation));
   camera.lookAt(target.x,ty,target.z);
   if(!renderPending&&!frameFailure){
    renderPending=true;
    renderer.renderAsync(scene,camera).catch(e=>{
     showGalleryInterruption(e,{hard:true});
    }).finally(()=>{renderPending=false;});
   }
  }catch(e){showGalleryInterruption(e,{hard:true});return;}
 }
 if(frameFailure){running=false;return;}
 requestAnimationFrame(draw);
}
function startDraw(){if(!running){running=true;renderer.frameBudget?.resetTiming();previousTime=performance.now();requestAnimationFrame(draw);}}
window.galleryClose=()=>{dismissMissionInterruption();clearRempartFallback();questAR?.end();item?.stopSpeaking?.();item?.setFiring?.(false);showRempartControls(null);if(companionControls)companionControls.hidden=true;requestId++;arReady=false;groundTick=5;frameFailure=false;arButton.textContent='AR · VOIR CHEZ MOI';item?.dispose?.();item=null;pivot.clear();modelViewer.removeAttribute('src');modelViewer.removeAttribute('ios-src');modelViewer.hidden=true;canvas.hidden=false;clearExports();arButton.disabled=true;if(viewer.hidden)void processGalleryThumbnails();};
window.galleryAngle=(side='face')=>{bearing=((item?.cameraFront??item?.front)?Math.PI:0)+(side==='dos'?Math.PI:side==='profil'?Math.PI/2:.30);elevation=.12;zoom=1;autoRotate=false;$('rotation').textContent='⟳ ROTATION AUTO : OFF';};
window.galleryResetView=()=>{bearing=((item?.cameraFront??item?.front)?Math.PI:0)+(item?.name==='BASTION-RX'?-.5:item?.name==='SP-09'?-.48:.45);elevation=item?.name==='BASTION-RX'?-.16:.16;zoom=1;autoRotate=false;$('rotation').textContent='⟳ ROTATION AUTO : OFF';};
window.galleryToggleRotation=()=>{autoRotate=!autoRotate;$('rotation').textContent=autoRotate?'⟳ ROTATION AUTO : ON':'⟳ ROTATION AUTO : OFF';};
window.galleryBuild=async(name,{keepAngle=false}={})=>{
 name=canonicalRempartGalleryName(canonicalOT01Name(name));
 const previous={bearing,elevation,zoom,autoRotate};
 window.galleryClose();const token=++requestId;
 setStatus('Chargement du modèle actif · '+galleryBuildVersion+'…');
 arButton.disabled=true;modelViewer.hidden=true;canvas.hidden=false;
 try{
  if(nativeGalleryFailure){showGalleryInterruption(nativeGalleryFailure,{name,hard:true});return;}
  try{await rendererReady;}catch(error){showGalleryInterruption(error,{name,hard:true});return;}
  const entry=await actualObject(name);
  if(token!==requestId||viewer.hidden){entry.dispose?.();return;}
  const repaired=repairMissingMaterials(entry.root);
  const {meshes:count,frame}=fitObject(entry.root);
  item={...entry,name,frame};showRempartControls(item);
  if(companionControls){companionControls.hidden=name!=='GAB-1'&&name!=='CAR-14';
   if(!companionControls.hidden){
    companionControls.dataset.identity=name;
    companionStatus.textContent='COMBAT · OPTIQUE SEULE';
    $('companion-speak').textContent='▶ FAIRE PARLER '+name;
    const moodOptions=name==='CAR-14'?[
     ['message','Message'],['danger','Danger'],['attaque','Attaque'],['cible','Cible verrouillée'],
     ['renfort','Amplification'],['joie','Joie'],['inquiet','Inquiétude']
    ]:[['message','Message'],['danger','Danger'],['soin','Soin / protection'],['joie','Joie'],['inquiet','Inquiétude']];
    $('companion-mood').replaceChildren(...moodOptions.map(([value,label])=>{
      const option=document.createElement('option');option.value=value;option.textContent=label;return option;
    }));
   }}
  if(keepAngle){({bearing,elevation,zoom,autoRotate}=previous);}
  else{bearing=Object.hasOwn(weaponNames,name)?1.2:((entry.cameraFront??entry.front)?Math.PI:0)+(name==='BASTION-RX'?-.5:name==='SP-09'?-.56:name==='BR-11'?-.43:.45);elevation=name==='BASTION-RX'?-.16:name==='BR-11'?-.065:.16;zoom=1;if(entry.outfit)autoRotate=false;}
  $('rotation').textContent=autoRotate?'⟳ ROTATION AUTO : ON':'⟳ ROTATION AUTO : OFF';groundTick=5;
  setStatus(entry.source+' · '+count+' maillages'+(repaired?' · '+repaired+' matériaux réparés':'')+' · glisser pour tourner, pincer pour zoomer.');
  if(arMode==='webxr')arButton.textContent='AR · PLACER DANS MA PIÈCE';
  arButton.disabled=false;startDraw();
 }catch(e){if(token!==requestId)return;if(showRempartFallback(name))return;console.error('Galerie Pink Wars',name,e);showGalleryInterruption(e,{name});}
};
rempartFire?.addEventListener('click',()=>{if(!item?.rempart||arPoseLocked||questAR?.active)return;item.setFiring(!item.isFiring());showRempartControls(item);});
$('companion-combat')?.addEventListener('click',()=>{
 if(item?.name!=='GAB-1'&&item?.name!=='CAR-14')return;item.stopSpeaking?.();companionStatus.textContent='COMBAT · OPTIQUE SEULE';
});
$('companion-speak')?.addEventListener('click',()=>{
 if(item?.name!=='GAB-1'&&item?.name!=='CAR-14')return;
 const mood=$('companion-mood')?.value||'message';
 // Unlock Web Audio only after a real click; the face still animates when sound is muted.
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!companionAudio&&Audio)try{companionAudio=new Audio()}catch{}
 const selected=item;
 const speak=()=>{if(item===selected)item.say?.(mood,{audio:companionAudio,sound:!!companionAudio});};
 if(companionAudio?.state==='suspended')void companionAudio.resume().then(speak).catch(speak);else speak();
});
window.galleryAR=async()=>{
 if(!item)return;
 const active=item;
 if(active.rempart){active.setFiring(false);showRempartControls(active);}
 if(arCheckPending){
  setStatus('Détection de la réalité mixte… réessaie dans un instant.');return;
 }
 if(arMode==='webxr'){
  if(questAR.active)return;
  arButton.disabled=true;
  setStatus(questAR.instructions);
  try{
   await questAR.start(navigator.xr,{root:active.root,bounds:visibleBounds,front:active.front,soldier:!!active.soldier,name:active.name});
  }catch(e){
   if(item===active){arButton.disabled=false;setStatus('Réalité mixte : '+(e.message||e)+'. Vérifie les autorisations du casque, puis réessaie.');}
  }
  return;
 }
 if(arMode==='quest-unavailable'){
  setStatus('Réalité mixte indisponible : ouvre le jeu dans Meta Quest Browser et vérifie que le passthrough est activé.');return;
 }
 if(arReady){
  if(arMode==='quick-look'){
   const url=modelViewer.getAttribute('ios-src');
   if(!url){setStatus('AR iOS : fichier USDZ absent.');return;}
   const a=document.createElement('a');a.href=url;a.rel='ar';
   const img=document.createElement('img');img.alt='Ouvrir dans Quick Look';a.append(img);
   a.style.cssText='position:absolute;left:-10000px;top:0';document.body.append(a);a.click();a.remove();return;
  }
  if(typeof modelViewer.activateAR==='function'){
   try{await modelViewer.activateAR();}catch(e){setStatus('Échec ouverture AR : '+(e.message||e));}
  }else setStatus('AR indisponible sur ce navigateur.');
  return;
 }
 arPoseLocked=true;
 let inspectionHands=null;
 arButton.disabled=true;
 setStatus('Conversion du modèle '+active.name+' pour la réalité augmentée…');
 try{
  await Promise.race([customElements.whenDefined('model-viewer'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Module AR non chargé')),10000))]);
  const isIOS=arMode==='quick-look';
  if(isIOS){
   const {USDZExporter}=await import('https://esm.sh/three@0.170.0/examples/jsm/exporters/USDZExporter.js');
   const exportRoot=new T.Group();
   // Explicitly locate the weapon holder: its userData.weaponModels contains all cached gun models.
   const weaponRoots=new Set();
   if(active.soldier)active.root.traverse(node=>{
    if(Array.isArray(node.userData?.weaponModels)){
     // Do not exclude the holder: its direct children include both gloves.
     for(const weapon of node.userData.weaponModels)weaponRoots.add(weapon);
    }
   });
   if(active.soldier){
    // Attach the actual rigged RLH gloves to the character's wrist bones;
    // no guessed XYZ offsets and no weapon grip adapter rotations.
    const {attachNativeARHands}=await import('./gallery-ar-hands.js');
    inspectionHands=attachNativeARHands(active.soldier,active.kit);
    active.soldier.shadowUnit?.cape?.update?.(0,'idle',0);
   }
   active.root.updateMatrixWorld(true);
   active.root.traverse(source=>{
    if(!source.isMesh&&!source.isSkinnedMesh)return;
    if(!source.geometry?.attributes?.position)return;
    // Visibility is inherited: inactive weapon models are hidden by parent groups.
    for(let ancestor=source;ancestor;ancestor=ancestor.parent){
     if(!ancestor.visible)return;
     // The soldier holds a gun rack containing every weapon model; never export that rack as part of a character.
     if(weaponRoots.has(ancestor))return;
    }
    // Geometry belongs to its native rig; export in world coordinates only after filtering.
    const material=Array.isArray(source.material)?source.material[0]:source.material;
    const isCape=/cape|tabard|tissée/i.test(source.name||'');
    const copy=new T.Mesh(source.geometry.clone(),new T.MeshStandardMaterial({color:isCape?new T.Color(0x171820):(material?.color?.clone?.()||new T.Color(0x8994a5)),metalness:isCape?0:Math.min(.8,material?.metalness??.35),roughness:isCape?.98:(material?.roughness??.5),transparent:false,opacity:1,depthWrite:true,side:T.DoubleSide}));
    source.updateWorldMatrix(true,false);
    // Freeze the active pose; skinned geometry must be baked, not exported as an unbound rig.
    if(source.isSkinnedMesh&&typeof source.applyBoneTransform==='function'){
     const pos=copy.geometry.attributes.position,v=new T.Vector3();
     for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);source.applyBoneTransform(i,v);pos.setXYZ(i,v.x,v.y,v.z);}
     pos.needsUpdate=true;copy.geometry.computeVertexNormals();
    }
    copy.applyMatrix4(source.matrixWorld);copy.updateMatrix();exportRoot.add(copy);
   });
   if(!exportRoot.children.length)throw Error('Aucun maillage compatible avec USDZ');
   // A character export must never contain an oversized weapon or stage prop.
   if(active.soldier){
    const rejects=[];
    for(const mesh of exportRoot.children){const b=new T.Box3().setFromObject(mesh),sz=b.getSize(new T.Vector3());if(sz.x>2.5||sz.y>3.2||sz.z>2.5)rejects.push(mesh);}
    for(const mesh of rejects)exportRoot.remove(mesh);
    if(!exportRoot.children.length)throw Error('Export AR : aucun maillage de personnage après filtrage');
   }
   // Normalize the AR snapshot to the character's actual height, not the hidden weapons' dimensions.
   if(active.soldier){
    const bounds=new T.Box3().setFromObject(exportRoot),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    if(size.y>.01){const scale=((active.outfit?.hero??active.name)==='GHJU'?1.7:1.8)/size.y;for(const mesh of exportRoot.children){mesh.position.sub(center).multiplyScalar(scale);mesh.scale.multiplyScalar(scale);}}
   }
   const bytes=await new USDZExporter().parseAsync(exportRoot,{maxTextureSize:1024});
   inspectionHands?.dispose();inspectionHands=null;
   if(active.soldier){active.soldier.gun.visible=!active.outfit;active.soldier.freeHand.visible=!active.outfit;}
   const url=URL.createObjectURL(new Blob([bytes],{type:'model/vnd.usdz+zip'}));exportUrls.push(url);modelViewer.setAttribute('ios-src',url);
   // Quick Look opens from the second direct user gesture, after conversion.
  }else{
   if(!active.glb){
    const {GLTFExporter}=await import('https://esm.sh/three@0.170.0/examples/jsm/exporters/GLTFExporter.js');
    const bytes=await new GLTFExporter().parseAsync(active.root,{binary:true,onlyVisible:true,maxTextureSize:1024});
    const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));exportUrls.push(url);modelViewer.src=url;
   }else modelViewer.src=active.glb;
  }
  if(item!==active)throw Error('Modèle changé pendant la préparation');
  arReady=true;arButton.textContent='LANCER EN AR';
  setStatus(isIOS?'Fichier USDZ prêt : appuyer sur LANCER EN AR pour ouvrir Quick Look.':'Modèle GLB prêt : appuyer sur LANCER EN AR.');
 }catch(e){arReady=false;setStatus('AR '+active.name+' : '+(e.message||e)+' · '+String(e.stack||'').slice(0,350));}
 finally{
  inspectionHands?.dispose();
  if(active.soldier){active.soldier.gun.visible=!active.outfit;active.soldier.freeHand.visible=!active.outfit;}
  arPoseLocked=false;
  arButton.disabled=!item;
 }
};
const touches=new Map();let drag=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];autoRotate=false;$('rotation').textContent='⟳ ROTATION AUTO : OFF';});
canvas.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;
 const old=touches.get(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);
 if(touches.size===1){bearing-=(e.clientX-old[0])*.009;elevation=Math.max(-1.1,Math.min(1.1,elevation+(e.clientY-old[1])*.006));}
 else if(touches.size===2){const points=[...touches.values()];const dist=Math.hypot(points[0][0]-points[1][0],points[0][1]-points[1][1]);if(canvas._distance)zoom=Math.max(.62,Math.min(2.5,zoom*canvas._distance/Math.max(5,dist)));canvas._distance=dist;}
});
function release(e){touches.delete(e.pointerId);if(touches.size<2)canvas._distance=0;}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.62,Math.min(2.5,zoom*(1+Math.sign(e.deltaY)*.07)));},{passive:false});
if(window.galleryPendingName&&!viewer.hidden)window.galleryBuild(window.galleryPendingName);


// Vignettes photographiques natives de la galerie — rendus figés des VRAIS modèles du moteur.
// Une seule scène légère, capture à la demande, aucun rendu continu et cache partagé Arsenal/Stats.
const galleryThumbCache=new Map();
const galleryThumbWaiters=new Map();
const galleryThumbQueue=[];
const galleryThumbQueued=new Set();
let galleryThumbBusy=false;
let galleryThumbStage=null;

async function initGalleryThumbStage(){
 if(galleryThumbStage)return galleryThumbStage;
 const thumbCanvas=document.createElement('canvas');
 const thumbRenderer=new WebGPURenderer({
  canvas:thumbCanvas,forceWebGL:true,antialias:false,alpha:false,preserveDrawingBuffer:true
 });
 await thumbRenderer.init();
 const mainGrade=globalThis.__PW_COLOR_GRADE;installPWColorGrade(thumbRenderer,{three:T});if(mainGrade)globalThis.__PW_COLOR_GRADE=mainGrade;
 thumbRenderer.setPixelRatio(1);
 thumbRenderer.setSize(224,224,false);
 thumbRenderer.outputColorSpace=T.SRGBColorSpace;
 thumbRenderer.toneMapping=T.ACESFilmicToneMapping;
 thumbRenderer.toneMappingExposure=1.36;
 const thumbScene=new T.Scene();
 thumbScene.background=new T.Color(0x101d2e);
 thumbScene.add(new T.HemisphereLight(0xecf4ff,0x142132,2.15));
 const mainLight=new T.DirectionalLight(0xffddf0,3.3);
 mainLight.position.set(-2.5,5,4);
 thumbScene.add(mainLight);
 const oppositeLight=new T.DirectionalLight(0x79baff,1.7);
 oppositeLight.position.set(4,1,-3);
 thumbScene.add(oppositeLight);
 const frontLight=new T.DirectionalLight(0xffeee4,3.1);
 frontLight.position.set(-2.6,4,-5.7);thumbScene.add(frontLight);
 const frontFill=new T.DirectionalLight(0xcfe8ff,1.28);
 frontFill.position.set(3.4,1.8,-4.7);thumbScene.add(frontFill);
 const accentLight=new T.DirectionalLight(0xfe69ba,1.7);
 accentLight.position.set(2,3,5);
 thumbScene.add(accentLight);
 const thumbPivot=new T.Group();
 thumbScene.add(thumbPivot);
 const thumbCamera=new T.PerspectiveCamera(41,1,.025,100);
 thumbCamera.position.set(1.35,.75,3.3);
 thumbCamera.lookAt(0,0,0);
 const portraitCamera=new T.OrthographicCamera(-1,1,1,-1,.025,1000);
 galleryThumbStage={thumbCanvas,thumbRenderer,thumbScene,thumbPivot,thumbCamera,portraitCamera};
 return galleryThumbStage;
}
async function renderGalleryThumbnail(name){
 const stage=await initGalleryThumbStage();
 let actor=null;
 try{
  actor=await actualObject(name);
  if(name==='S-19'&&!actor.probeReady)throw Error('S-19 Blender V3 indisponible');
  stage.thumbRenderer.setSize(actor.outfit?384:224,actor.outfit?384:224,false);
  repairMissingMaterials(actor.root);
  actor.animate?.(0.12,.016);
  actor.root.updateMatrixWorld(true);
  const box=visibleBounds(actor.root,{freshSkin:true,cameraBounds:true});
  if(box.isEmpty())throw Error('Modèle vide : '+name);
  const size=box.getSize(new T.Vector3());
  const center=box.getCenter(new T.Vector3());
  const isPerson=name==='GHJU'||name==='LYLU';
  const isPortrait=isPerson||name==='NOX-1'||name.endsWith(' · CIVIL')||Object.hasOwn(enemyForms,name)||name==='REC-01'||name==='SE-03'||name==='SE-04';
  const centered=new T.Group();
  centered.add(actor.root);
  stage.thumbPivot.add(centered);
  let selectedCamera=stage.thumbCamera;
  if(isPortrait&&name!=='S-19'&&!actor.rempart){
   // A REAL three-quarter frontal headshot, not a stretched/zoomed CSS bitmap:
   // keep the actual native head meshes, and crop using camera framing.
   let headCenter=new T.Vector3(center.x,box.min.y+size.y*.84,center.z);
   let cropHeight=Math.max(.18,size.y*.37),exactHeadBox=null;
   if(isPerson&&actor.soldier?.head){
    actor.soldier.head.updateWorldMatrix(true,true);
    const helmetBox=visibleBounds(actor.soldier.head,{freshSkin:true,cameraBounds:true});
    if(!helmetBox.isEmpty()){
     const helmetSize=helmetBox.getSize(new T.Vector3());
     headCenter=helmetBox.getCenter(new T.Vector3());exactHeadBox=helmetBox;
     cropHeight=Math.max(helmetSize.y*1.53,helmetSize.x*1.28,.20);
    }
   }else if(name==='RPT-17'){
    headCenter.y=box.min.y+size.y*.65;
    cropHeight=Math.max(size.y*.72,.32);
   }else{
    if(name==='BR-11')cropHeight=Math.max(size.y*.43,.30);
    if(name==='SE-04')cropHeight=Math.max(size.y*.88,size.x*1.05,.35);
    if(name==='SE-03')cropHeight=Math.max(size.y*.35,.35);
    // Native skeletons on BRUTE, SYNTH and RECO1/REMPART expose different head-bone names.
    // Prefer their true 3D head position to a bbox polluted by weapons or shoulders.
    const headBone=actor.root.userData.bruteModel?.getObjectByName('Head')||actor.root.getObjectByName('sensor-head')
      ||actor.root.getObjectByName('mixamorigHead')
      ||actor.root.getObjectByName('Head');
    if(headBone){
     headBone.updateWorldMatrix(true,false);
     const position=headBone.getWorldPosition(new T.Vector3());
     if(position.y>box.min.y+size.y*.52&&position.y<box.max.y+size.y*.10){
      headCenter.set(position.x,position.y-(name==='BR-11'?.15:0),position.z);
     }
    }
   }
   // Frame the actual helmet when available. Otherwise retain the portrait crop,
   // but include the head crown and account for the three-quarter projection.
   headCenter.clamp(box.min,box.max);
   const hh=cropHeight*.5;
   const portraitBox=exactHeadBox??{
    min:{x:Math.max(box.min.x,headCenter.x-hh*.76),y:Math.max(box.min.y,headCenter.y-hh),z:Math.max(box.min.z,headCenter.z-hh*.72)},
    max:{x:Math.min(box.max.x,headCenter.x+hh*.76),y:Math.min(box.max.y,headCenter.y+cropHeight*.72),z:Math.min(box.max.z,headCenter.z+hh*.72)}
   };
   const cam=stage.portraitCamera,bearing=Math.atan2(.43,-1),elevation=Math.atan2(.11,Math.hypot(.43,1));
   const frame=orthographicFrame(portraitBox,{bearing,elevation,padding:exactHeadBox?1.42:1.12});
   const target=frame.center,span=frame.span,distance=Math.max(5,size.y*4);
   centered.position.set(-target.x,-target.y,-target.z);
   stage.thumbPivot.scale.setScalar(1);
   stage.thumbPivot.rotation.set(0,0,0);
   cam.left=-span/2;cam.right=span/2;cam.top=span/2;cam.bottom=-span/2;
   cam.position.set(distance*.43,distance*.11,-distance);
   cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   selectedCamera=cam;
  }else if(actor.outfit){
   centered.position.set(-center.x,-center.y,-center.z);
   stage.thumbPivot.scale.setScalar(1);
   stage.thumbPivot.rotation.set(0,0,0);
   const cam=stage.portraitCamera,distance=Math.max(4,size.y*3);
   const span=orthographicFrame(box,{bearing:Math.atan2(.21,-1),elevation:Math.atan2(.06,Math.hypot(.21,1)),padding:1.12}).span;
   cam.left=-span/2;cam.right=span/2;cam.top=span/2;cam.bottom=-span/2;
   cam.position.set(distance*.21,distance*.06,-distance);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   selectedCamera=cam;
  }else{
   // Rempart keeps its full silhouette, including cannon and shield, like the S-19.
   const scale=2.1/Math.max(size.x,size.y,size.z,.02);
   centered.position.set(-center.x,-center.y,-center.z);
   stage.thumbPivot.scale.setScalar(scale);
   stage.thumbPivot.rotation.y=actor.front?Math.PI:(name==='GAB-1'||name==='CAR-14'?.35:.10);
   if(name==='S-19')stage.thumbCamera.position.set(1.18,1.62,2.78);
   else stage.thumbCamera.position.set(1.22,.50,3.45);
   stage.thumbPivot.updateMatrixWorld(true);
   const fullBounds=visibleBounds(actor.root,{cameraBounds:true});
   const pos=stage.thumbCamera.position,bearing=Math.atan2(pos.x,pos.z),elevation=Math.atan2(pos.y,Math.hypot(pos.x,pos.z));
   const frame=perspectiveFrame(fullBounds,{aspect:1,fov:stage.thumbCamera.fov,bearing,elevation,padding:1.12});
   pos.set(frame.center.x+frame.distance*Math.sin(bearing)*Math.cos(elevation),frame.center.y+frame.distance*Math.sin(elevation),frame.center.z+frame.distance*Math.cos(bearing)*Math.cos(elevation));
   stage.thumbCamera.lookAt(frame.center.x,frame.center.y,frame.center.z);
  }
  await stage.thumbRenderer.renderAsync(stage.thumbScene,selectedCamera);
  const image=stage.thumbCanvas.toDataURL('image/png');
  if(!image.startsWith('data:image/png;base64,')||image.length<1000)throw Error('Capture de miniature vide');
  return image;
 }finally{
  actor?.dispose?.();
  stage.thumbPivot.clear();
  stage.thumbPivot.scale.setScalar(1);
  stage.thumbPivot.rotation.set(0,0,0);
 }
}
function applyGalleryThumbnail(img,src){
 if(!img.isConnected)return;
 img.src=src;
 const holder=img.closest('.gallery-thumb');
 if(holder)holder.dataset.state='ready';
}
async function processGalleryThumbnails(){
 if(galleryThumbBusy||!viewer.hidden)return;
 galleryThumbBusy=true;
 try{
  while(galleryThumbQueue.length){
   if(!viewer.hidden)break;
   const name=galleryThumbQueue.shift();
   galleryThumbQueued.delete(name);
   const waiters=galleryThumbWaiters.get(name);
   if(!waiters||![...waiters].some(img=>img.isConnected)){
    galleryThumbWaiters.delete(name);continue;
   }
   try{
    const src=galleryThumbCache.get(name)||await renderGalleryThumbnail(name);
    galleryThumbCache.set(name,src);
    for(const img of waiters)applyGalleryThumbnail(img,src);
   }catch(error){
    console.warn('Galerie : miniature native indisponible pour',name,error);
    for(const img of waiters){
     if(img.isConnected)img.closest('.gallery-thumb')?.setAttribute('data-state','unavailable');
    }
   }finally{
    galleryThumbWaiters.delete(name);
   }
   // Une capture par frame, sans boucle 3D permanente en arrière-plan.
   await new Promise(resolve=>requestAnimationFrame(resolve));
  }
 }finally{
  galleryThumbBusy=false;
 }
}
window.galleryRequestThumbnail=(name,img)=>{
 name=canonicalRempartGalleryName(canonicalOT01Name(name));
 if(!name||!img)return;
 if(galleryThumbCache.has(name)){applyGalleryThumbnail(img,galleryThumbCache.get(name));return;}
 let waiters=galleryThumbWaiters.get(name);
 if(!waiters){waiters=new Set();galleryThumbWaiters.set(name,waiters);}
 waiters.add(img);
 if(!galleryThumbQueued.has(name)){
  galleryThumbQueued.add(name);galleryThumbQueue.push(name);
 }
 void processGalleryThumbnails();
};
window.dispatchEvent(new Event('gallery-thumbnails-ready'));
