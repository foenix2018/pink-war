import {createCampaignVoicePlayer,campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {updateCampaignOptics,disposeCampaignOptics} from './campaign-optics.js?v=fixture-coverage-2';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {actionFor,durationOf,progressOf,adultInventory,liftFloor} from './m00-actions.js';
import {createM00Audio} from './m00-scene-audio.js?v=3-room-acoustics-1';
import {createYoungPartner,createMemoryViewer} from './m00-young-partner.js';
import {createM00Cast} from './m00-playable-cast.js';
import {createRadioSalvageRoom} from './m00-radio-salvage.js';
import {createBlenderRoom} from './m00-room-loader.js';
import {createCompanionModel} from './companion-model.js';
import {createVesperWorld} from './m00-vesper-world.js';
import {createPrologueArchive} from './m00-archive-interiors.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js?v=i2-right-3';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {arrowGuidance} from './objective-arrow.js';
import {createSurfaceSteps} from './surface-steps.js';
import {prequelClock,prequelViewSlices,prequelDamping,prequelMove,prequelFloor,createPrequelCadence,PREQUEL_FOOT_SURFACES} from './m00-walk-feel.js';
import {filmURL} from './prequel-film-route.js?v=1';
import {continuePrequel,continuationTarget} from './m00-continuation.js?v=arrival-receipt-3';
import {createCapsulesSite} from './m00-capsules.js';
import {loadVesperPlayableAssets} from './m00-vesper-blender.js';
import {createRefugeConstruction} from './m00-refuge-construction.js';
import {capsuleOwner,capsuleReveal} from './m00-capsules-state.js';
import {HEROES,STAGES,heroOf,stageCopy,stageTarget,createState,readyToAct,advance,readCheckpoint,readPrequelProgress,saveCheckpoint,restartCheckpoint} from './m00-playable-state.js';
import {BODY_RADIUS,CITY_BOUNDS,CASERNE_BOUNDS,REFUGE_BOUNDS,createWalkCollision,lineFree,routeTo} from './m00-walk-collision.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const readStorage=()=>{try{return localStorage;}catch{return null;}};
const storage=readStorage(),safeGet=k=>{try{return storage?.getItem(k)}catch{return null;}},settings=(()=>{try{return JSON.parse(storage?.getItem('rosee-settings')||'{}')||{};}catch{return{};}})();
const quality=params.get('quality')||settings.quality||'auto';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const keys=new Set(),cadence=createPrequelCadence();let selected=heroOf(params.get('character')||safeGet('pink-war-character'));
let state=null,canvas=$('world'),renderer=null,scene=null,camera=null,world=null,collision=null,zone=null,torch=null,torchTarget=null,archiveLights=[],archiveGlow=[],profile=null,pad=null,touch=null,hud=null,pause=null;
let active=false,paused=false,transitioning=false,failed=false,renderBusy=false,renderPending=null,disposed=false,mouseDrag=null,raf=0,previous=0,time=0,zoneTime=0,captionUntil=0,route=[],lastRoute=0,lastHUD=0;
let audio=null,steps=null,ambience=null,ambiencePath='',dialogue=null,liftOpen=0,companions=[],lastView=0,cast=null,action=null,motif=null,soundscape=null,liftOverride=null,lastSound=0,optionalDone=false,optionalTask=null,memories=new Set(),partner=null,viewer=null,speaker='',nextMemory=0,quiet=null,staticCollision=null,siblingShown=false,construction=null;
const age=()=>{const s=stageCopy(state.stage,state.hero),h=HEROES[state.hero];return s.adult?h.adultEye:s.discovery?h.eye+(h.adultEye-h.eye)*2/7:h.eye;};
const canLook=()=>active&&!paused&&!transitioning&&!state?.finished&&(!action||action.phase==='farewell')&&!motif&&!hud?.isOpen&&!document.hidden&&!failed;
const valid=()=>active&&!paused&&!transitioning&&!state?.finished&&!dialogue&&!action&&!motif&&!quiet&&!hud?.isOpen&&!document.hidden&&!failed;

function select(hero){
 selected=heroOf(hero);document.body.dataset.hero=selected;
 for(const b of $('heroes').querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',String(b.dataset.hero===selected));
 const saved=readPrequelProgress(storage,selected);$('resume').hidden=!saved.finished&&saved.stage===0;$('resume').textContent=saved.finished?'Poursuivre l’histoire':'Reprendre';$('start').firstChild.textContent=saved.finished?'Rejouer ':'Jouer ';
}
$('heroes').addEventListener('click',e=>{const b=e.target.closest('button[data-hero]');if(b&&!state)select(b.dataset.hero);});
select(selected);
$('start').onclick=()=>start(0);
$('resume').onclick=()=>{const p=readPrequelProgress(storage,selected);if(p.finished){showSavedComplete(p);return;}void start(p.stage);};
$('replay').onclick=()=>{const u=new URL(location.href);u.searchParams.set('character',state.hero);u.searchParams.set('resume','0');location.replace(u);};
$('next-story').onclick=()=>{if(!state?.finished)return;continuePrequel(storage,{hero:state.hero,quality,renderer:params.get('renderer')});location.assign(filmURL({characterId:state.hero,quality,renderer:params.get('renderer')}));};
$('voir-film').onclick=()=>location.assign(filmURL({characterId:selected,quality,renderer:params.get('renderer'),retour:'prequel'}));
$('recover').onclick=()=>{const u=new URL(location.href);u.searchParams.set('character',state?.hero||selected);u.searchParams.set('resume','1');location.replace(u);};
$('dismiss-caption').onclick=()=>{if(!dialogue){$('prequel-caption').hidden=true;captionUntil=0;}};
$('equipment').onclick=()=>useEquipment();
$('m00-confirm').onclick=()=>confirmAction();$('m00-cancel').onclick=()=>cancelAction();$('m00-optional').onclick=()=>optionalInteraction();$('m00-inspect').onclick=()=>inspectMemory();

function showSavedComplete(progress){if(state)return;state=createState(selected,progress.stage);state.finished=true;$('prequel-menu').hidden=true;$('complete').hidden=false;const target=continuationTarget(storage,{hero:state.hero,quality,renderer:params.get('renderer')});$('next-story').textContent=target?.includes('screen=chapters')?'Voir le film →':'Le film, puis la vallée →';}
function showLoading(title,text){$('load-title').textContent=title;$('load-text').textContent=text;$('prequel-loading').hidden=false;$('recover').hidden=$('back-error').hidden=true;}
function errorScreen(message){
 failed=true;active=false;transitioning=false;clearInput();pauseAudio();
 hud?.setVisible(false);pause?.setVisible(false);
 $('prequel-menu').hidden=true;showLoading('La scène n’a pas pu démarrer',message);
 $('recover').hidden=$('back-error').hidden=false;
}
const drawSoon=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
function clearMouse(){
 const a=mouseDrag;mouseDrag=null;
 if(a&&canvas.hasPointerCapture?.(a.id))try{canvas.releasePointerCapture(a.id);}catch{}
 if(document.pointerLockElement===canvas)document.exitPointerLock?.();
}
function clearInput(){keys.clear();touch?.reset();pad?.reset();cadence.reset();clearMouse();}
function rotate(dx,dy){
 state.player.yaw=Math.atan2(Math.sin(state.player.yaw-dx),Math.cos(state.player.yaw-dx));
 state.player.pitch=clamp(state.player.pitch-dy,-1.28,1.28);
}
const prequelVoice=createCampaignVoicePlayer({getContext:()=>audio,enabled:()=>settings.sound!==false&&active&&!paused&&!document.hidden});
function prequelVoiceLine(name,text){const key=String(name).toLowerCase();return {speaker:name,voice:key==='ghju'||key==='lylu'?key+(state&&STAGES[state.stage]?.adult?'':'-jeune'):undefined,text};}
function speak(name,text,duration=8){speaker=name;
 prequelVoice.play(prequelVoiceLine(name,text));
 $('caption-name').textContent=name;$('caption-text').textContent=text;$('prequel-caption').hidden=!text;
 captionUntil=text?time+duration:0;
 if(text)document.dispatchEvent(new CustomEvent('pw-journal-radio',{detail:{name,text}}));
}
function audioOn(){
 if(settings.sound===false)return;
 try{
  const A=window.AudioContext||window.webkitAudioContext;if(A&&!audio){audio=window.__PINKWAR_BOOT_AUDIO||new A();soundscape=createM00Audio(audio);steps=createSurfaceSteps(audio,{surfaces:PREQUEL_FOOT_SURFACES});void steps.load().catch(()=>{});}
  void audio?.resume?.().catch(()=>{});
  if(ambience&&active&&!paused)void ambience.play().catch(()=>{});
 }catch{}
}
function pauseAudio(){prequelVoice.stop();cadence.reset();steps?.pause?.();soundscape?.stopAll();ambience?.pause();void audio?.suspend?.().catch(()=>{});}
function ambient(){if(settings.sound===false||!state||!soundscape||!active||paused||transitioning)return;void soundscape.set(stageCopy(state.stage,state.hero),state.player,{quiet:!!quiet||!!motif});}
function cue(id,options={}){if(settings.sound!==false)void soundscape?.cue(id,options);}
function readMemories(){try{return new Set(JSON.parse(storage?.getItem('pink-wars-prequel-v3-memories-'+state.hero)||'[]'));}catch{return new Set();}}
function retain(name){memories.add(name);try{storage?.setItem('pink-wars-prequel-v3-memories-'+state.hero,JSON.stringify([...memories]));}catch{}}
function memoryUI(){const m=$('m00-memories');if(!state)return;const s=STAGES[state.stage];if(s.adult){m.replaceChildren(...adultInventory(STAGES,state.stage).map(i=>{const el=document.createElement('span');el.dataset.done=String(i.done);el.textContent=(i.done?'✓ ':'○ ')+i.label;return el;}));m.hidden=false;}else{const items=[...memories].map(i=>({bracelet:'Fil rose',button:'Bouton bleu',watch:'Montre · 05:00',message:'Message conservé','message.01':'Message conservé'}[i])).filter(Boolean);m.textContent=items.join(' · ');m.hidden=!items.length;}}
const hideSpot={x:-4.7,z:-1.6,r:1.35};
function optionalUI(){const b=$('m00-optional'),s=STAGES[state.stage],p=state.player,near=s.space==='apartment'&&!s.flashback&&Math.hypot(p.x+3.8,p.z-2.0)<1.9,atDesk=s.space==='apartment'&&Math.hypot(p.x+6,p.z+2.7)<1.5;const eligible=['home-motif','home-bedroom','mother','father','dinner','home-exit'].includes(s.id);const inspect=$('m00-inspect');inspect.title='Souvenir · Triangle (manette)';b.title='Interaction facultative · Carré bref (manette)';inspect.hidden=!valid()||!['bracelet','button','watch'].some(k=>memories.has(k));if(!valid()||!eligible){b.hidden=true;return;}if(optionalTask==='seek'){b.hidden=false;b.textContent=Math.hypot(p.x-hideSpot.x,p.z-hideSpot.z)<=hideSpot.r?'Trouver Gabrielle':'Cherche derrière le canapé';b.disabled=Math.hypot(p.x-hideSpot.x,p.z-hideSpot.z)>hideSpot.r;return;}b.disabled=false;if(near&&!optionalDone){b.hidden=false;b.textContent='Jouer à cache-cache avec Gabrielle';b.dataset.optional='hide';}else if(atDesk&&!memories.has('message.01')){b.hidden=false;b.dataset.optional='message';b.textContent='Écouter le répondeur';}else b.hidden=true;}
function optionalInteraction(){if(!valid()||$('m00-optional').hidden)return;const b=$('m00-optional');if(optionalTask==='seek'){if(Math.hypot(state.player.x-hideSpot.x,state.player.z-hideSpot.z)>hideSpot.r)return;optionalTask=null;optionalDone=true;retain('bracelet');retain('button');memoryUI();partner?.setMemory(memories);speak('GABRIELLE',state.hero==='ghju'?'Tu m’as trouvée ! Bouge pas, je noue le fil rose.':'Tu m’as trouvée ! Je noue le fil à GHJU. Carla a quelque chose pour toi.',5.8);b.hidden=true;return;}if(b.dataset.optional==='message'){retain('message.01');memoryUI();speak('RÉPONDEUR · GABRIELLE','GHJU, t’as oublié ton goûter… et Carla en a pris la moitié !',6.5);cue('click',{gain:.18});b.hidden=true;return;}optionalTask='seek';speak('GABRIELLE','Ferme les yeux ! Tu ne me trouveras jamais.',5.4);}
async function inspectMemory(){if(!valid()||!viewer)return;const keys=[...(state.hero==='ghju'&&memories.has('bracelet')?['pink-thread']:[]),...(state.hero==='lylu'&&memories.has('button')?['blue-button']:[]),...(state.hero==='lylu'&&memories.has('watch')?['watch-0500']:[])];if(!keys.length)return;if(viewer.stats().visible){viewer.hide();return;}if(!scene.children.includes(camera))scene.add(camera);const key=keys[nextMemory++%keys.length];await viewer.show(key,camera);speak('SOUVENIR',({'pink-thread':'Le fil rose de Gabrielle.','blue-button':'Le bouton bleu de Carla.','watch-0500':'Cinq heures. La montre s’est arrêtée.'})[key],4);}
function positionEquipment(){const r=[...document.querySelectorAll('[data-session="pause"]')].map(e=>e.getBoundingClientRect()).filter(x=>x.width>8&&x.height>8).sort((a,b)=>b.bottom-a.bottom)[0];if(!r)return;const b=$('equipment'),top=Math.round(r.bottom+10)+'px',right=Math.max(8,Math.round(innerWidth-r.right))+'px';if(b.style.top!==top)b.style.top=top;if(b.style.right!==right)b.style.right=right;}
function equipmentUI(){
 const h=HEROES[state.hero],b=$('equipment');b.hidden=!state.equipment||state.finished;
 b.setAttribute('aria-pressed',String(state.using));b.setAttribute('aria-label',h.item+(state.using?' activée':' disponible')+' (L ou R)');
 $('equip-icon').textContent=state.hero==='lylu'?'▰':'◖';
 $('equip-label').textContent=h.item.toUpperCase();$('equip-state').textContent=state.hero==='lylu'?(state.using?'ALLUMÉE':'ÉTEINTE'):'CANAL 07';positionEquipment();
}
function useEquipment(){
 if(!valid()||!state.equipment)return;
 audioOn();
 if(state.hero==='lylu'){state.using=!state.using;speak('LYLU',state.using?'Lampe allumée.':'Lampe éteinte.',2.2);}
 else {
  state.using=!state.using;
  const s=state.stage;
  if(state.using)speak('CANAL 07',!STAGES[s].blackout?'Canal de secours 07.':STAGES[s].id==='veille4'?'La liaison avec l’équipe des pompes est perdue.':'Le réseau principal ne répond plus. Les équipes utilisent le canal 07.',5.5);
 }
 equipmentUI();
}
function guide(force=false){
 const target=optionalTask==='seek'?hideSpot:stageTarget(state.stage,state.hero),p=state.player;
 if(dialogue||action||motif||quiet)return null;
 if(!optionalTask&&readyToAct(state.stage,state.hero,p)){route=[];return arrowGuidance(p,target,p.yaw);}
 if(force||time-lastRoute>2.2&&(!route.length||!lineFree(collision,p,route[0]))){
  route=routeTo(collision,p,target)||[];lastRoute=time;
 }
 while(route.length>1&&Math.hypot(route[0].x-p.x,route[0].z-p.z)<.65)route.shift();
 while(route.length>1&&lineFree(collision,p,route[1]))route.shift();
 const next=route[0]||target,g=arrowGuidance(p,next,p.yaw);if(g){const d=Math.hypot(target.x-p.x,target.z-p.z);g.route=Math.ceil(d)+' m';g.distance=d;g.at={x:next.x,y:0,z:next.z};}return g;
}
function updateHUD(force=false){
 if(!hud||!state||!collision)return;const s=stageCopy(state.stage,state.hero),p=state.player;
 if(!force&&time-lastHUD<.095)return;lastHUD=time;positionEquipment();
 const game={mode:'campaign',state:paused?'paused':'playing',time,characterId:state.hero,player:p,enemies:[],bullets:[],charges:0,shieldCapacity:0,ownedWeapons:new Set(),carriedWeapons:[],weaponIndex:-1,weapon:{name:'',capacity:0},ammo:[],inHideout:true,refugeSuitWorn:false,hideoutArmorLevel:0};
 hud.update(game,{capabilities:{level:0},calme:'préquel civil, sans armure ni arme'});
 const hideObjective=!!quiet||['farewell','capsule-wait','capsule-open'].includes(action?.phase)||(dialogue&&['waiting','last-message','departure','adult-motif','adult-brief'].includes(s.id));hud.setObjective(hideObjective?{label:'',detail:'',guided:false}:{label:optionalTask==='seek'?'SOUVENIR · CACHE-CACHE':'PRÉQUEL · '+s.name,detail:optionalTask==='seek'?'Trouve Gabrielle près du canapé.':s.objective,guided:!state.finished,guidance:guide(force)});
 hud.setCompanionAvailable(!!s.adult);
 const portrait=hud.root.querySelector('.pw-hud-companion');if(portrait&&s.adult){portrait.disabled=true;portrait.setAttribute('aria-label',state.hero==='lylu'?'CAR-14 accompagne LYLU':'GAB-1 accompagne GHJU');portrait.removeAttribute('aria-controls');}
 hud.setContext(!dialogue&&!action&&!motif&&!quiet&&!state.finished&&readyToAct(state.stage,state.hero,p)?s.action:'');
 $('prequel-dot').hidden=!!dialogue||!!action||!!motif||!!quiet||!readyToAct(state.stage,state.hero,p);
}
function poseView(){
 const p=state.player,eye=age(),elapsed=prequelClock(time-lastView),slices=prequelViewSlices(elapsed);
 const s=stageCopy(state.stage,state.hero);
 if(zone==='city'){
  world.update(s.shot,zoneTime,canvas.clientWidth/Math.max(1,canvas.clientHeight),{reduced,view:{x:p.x,z:p.z,eye,yaw:p.yaw,pitch:p.pitch},night:!!s.blackout});
 }else{
  camera.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);camera.fov=65;if(action?.phase==='farewell'){const e=Math.max(0,time-action.started),u=Math.min(1,e/1.35);camera.fov=65-25*u*u*(3-2*u);}camera.position.set(p.x,eye,p.z);camera.rotation.set(p.pitch,p.yaw,0,'YXZ');camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  if(zone==='lobby'){const goal=liftOverride===null?(s.lift==='open'?1:0):liftOverride;liftOpen+=(goal-liftOpen)*prequelDamping(3.2/60,elapsed);if(Math.abs(liftOpen-goal)<.006)liftOpen=goal;world.setLift?.(liftOpen);}
  const adultLight=s.adult?({'adult-arrival':.32,'adult-electronics':.43,'adult-battery':.66,'adult-radio-entry':.66,'adult-radio':.80,'adult-radio-exit':.80,'adult-listen-entry':1,'adult-motif':motif?1:action?.phase==='run'?.8+.2*progressOf(action.plan,time-action.started).progress:.8,'adult-brief':1}[s.id]||1):1;
  for(const [o,base] of archiveLights)o.intensity=base*(s.blackout?(o.isHemisphereLight?.25:o.isPointLight?.09:.10):adultLight);for(const [m,base] of archiveGlow)m.emissiveIntensity=base*(s.blackout?.35:adultLight);
 }
 for(const [i,c] of companions.entries()){c.g.visible=!!s.adult;if(s.adult){const a=p.yaw,side=i?1:-1;const target=new T.Vector3(p.x+side*.78*Math.cos(a)-1.4*Math.sin(a),1.43+.06*Math.sin(time*1.5+i*2),p.z-side*.78*Math.sin(a)-1.4*Math.cos(a));if(c.first){c.g.position.copy(target);c.first=false;}else if(collision.free(target.x,target.z,.15,false)&&lineFree(collision,c.g.position,target,.15))c.g.position.lerp(target,prequelDamping(.055,elapsed));c.g.rotation.y=Math.atan2(p.x-c.g.position.x,p.z-c.g.position.z);for(let i=0;i<slices.count;i++)c.model.update(slices.dt,{pulse:.2});}}
 if(elapsed>0){for(let i=0;i<slices.count;i++){world.tickCapsuleEscort?.(slices.dt,p);cast?.update(slices.dt,p,s.id);partner?.tick(slices.dt,p,s,speaker);}viewer?.update(elapsed);}lastView=time;
 if(torch){
  torch.visible=state.equipment&&(state.hero==='lylu'&&state.using||state.hero==='ghju'&&!!s.blackout);
  torch.intensity=(state.hero==='lylu'?28:9)*(viewer?.stats().visible?.17:1);
  torch.position.copy(camera.position);const d=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  torchTarget.position.copy(camera.position).addScaledVector(d,4);torchTarget.updateMatrixWorld(true);
 }
}
function resize(){
 if(!renderer||!camera)return;
 const w=innerWidth,h=innerHeight;renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,w,h));renderer.setSize(w,h,false);
 camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();positionEquipment();
}
function validSpawn(){
 const p=state.player;if(collision.free(p.x,p.z,BODY_RADIUS,false))return;
 const initial=STAGES[state.stage].spawn;
 for(const pos of [{x:initial.x,z:initial.z},...Array.from({length:16},(_,i)=>({x:initial.x+Math.sin(i*Math.PI/8)*.7,z:initial.z+Math.cos(i*Math.PI/8)*.7}))])
  if(collision.free(pos.x,pos.z,BODY_RADIUS,false)){Object.assign(p,pos);return;}
 throw new Error('Point de contrôle obstrué.');
}
async function loadZone(space,{initial=false}={}){
 transitioning=true;clearInput();pauseAudio();$('pw-native-load').value=.24;
 const s=stageCopy(state.stage,state.hero);showLoading(s.name,({city:'Les rues de Vesper',lobby:'Hall de l’immeuble',apartment:'Appartement familial',lab:'Complexe médical des Tilleuls',caserne:'Salle radio AEGIS 07',refuge:'AEGIS · espace de repli',farewell:'AEGIS 07 · baie vitrée',capsules:'2191 · route de la caserne 07','radio-salvage':'AEGIS · local radio indépendant'})[space]||'Chargement du décor');
 await drawSoon();
 if(renderPending){let timer;try{await Promise.race([renderPending,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Rendu en attente')),2400);})]);}finally{clearTimeout(timer);}}
 if(world){construction?.dispose();construction=null;viewer?.hide();partner?.root.removeFromParent();cast?.dispose();cast=null;for(const c of companions){c.model.dispose();c.g.removeFromParent();}companions=[];torch?.dispose?.();torch?.removeFromParent();torchTarget?.removeFromParent();world.dispose();world=null;}
 zone=space;zoneTime=0;archiveLights=[];archiveGlow=[];liftOverride=null;liftOpen=s.lift==='open'?1:0;
 if(space==='city'){
  const compact=profile.phone||profile.economy||profile.compatible;const blenderAssets=await loadVesperPlayableAssets({compact});world=createVesperWorld(T,{compact,playable:true,blenderAssets});
  const p=state.player,frame=world.update(s.shot,0,innerWidth/innerHeight,{reduced,view:{x:p.x,z:p.z,eye:age(),yaw:p.yaw,pitch:p.pitch},night:!!s.blackout});
  scene=frame.scene;camera=frame.camera;
 }else if(space==='caserne'||space==='refuge'){
  world=createPrologueArchive(T,space,{compact:profile.phone||profile.economy||profile.compatible,playable:true});scene=world.scene;camera=world.camera;
  scene.traverse(o=>{if(o.isLight)archiveLights.push([o,o.intensity]);if(o.isMesh&&o.material?.emissiveIntensity>0&&!archiveGlow.some(a=>a[0]===o.material))archiveGlow.push([o.material,o.material.emissiveIntensity]);});
 }else if(space==='capsules'){
  world=await createCapsulesSite(T);scene=world.scene;camera=world.camera;world.setCapsuleStage(s.id);
 }else if(space==='radio-salvage'){
  world=await createRadioSalvageRoom(T);scene=world.scene;camera=world.camera;
 }else{
  world=await createBlenderRoom(T,space,{compact:profile.phone||profile.economy||profile.compatible});scene=world.scene;camera=world.camera;world.setLift?.(liftOpen);
 }
 $('pw-native-load').value=.68;
 collision=world.collision||createWalkCollision(T,scene,space==='city'?CITY_BOUNDS:space==='refuge'?REFUGE_BOUNDS:CASERNE_BOUNDS);
 if(space==='refuge'&&s.adult){construction=await createRefugeConstruction(T,scene);construction.setStage(s.id);const base=collision,props=construction.collision;collision={...base,free:(x,z,r=BODY_RADIUS,live=true)=>base.free(x,z,r,live)&&props.free(x,z,r,false)};}
 staticCollision=collision;if(space==='apartment'||space==='lab'||s.adult){const base=collision;cast=createM00Cast(T,scene,space,{adult:!!s.adult,collision:base});collision={...base,free:(x,z,r=BODY_RADIUS,live=true)=>base.free(x,z,r,live)&&(!live||cast.depth(x,z,r)<1e-8),dynamicDepth:(x,z,r=BODY_RADIUS)=>(base.dynamicDepth?.(x,z,r)||0)+cast.depth(x,z,r)};}
 if(s.adult){for(const [i,defensive] of [true,false].entries()){const g=new T.Group();scene.add(g);const model=createCompanionModel(T,g,defensive);companions.push({g,model,first:true});}}
 validSpawn();if(!partner)partner=createYoungPartner(T,state.hero);const showSibling=!s.adult&&!['repli','evac'].includes(s.id);siblingShown=showSibling;partner.attach(scene,staticCollision,state.player,showSibling,{behind:!!s.reunion||!!s.discovery});void partner.ready.then(ok=>{if(ok)partner.setMemory(memories);});const live=collision;collision={...live,free:(x,z,r=BODY_RADIUS,liveCheck=true)=>live.free(x,z,r,liveCheck)&&(!liveCheck||partner.depth(x,z,r)<1e-8),dynamicDepth:(x,z,r=BODY_RADIUS)=>(live.dynamicDepth?.(x,z,r)||0)+partner.depth(x,z,r)};poseView();
 torch=new T.SpotLight(0xffefd7,0,16,.46,.66,2);torch.visible=false;torchTarget=new T.Object3D();torch.target=torchTarget;scene.add(torch,torchTarget);
 poseView();resize();route=[];lastRoute=-10;$('pw-native-load').value=.88;
 await drawSoon();
 $('pw-native-load').value=1;transitioning=false;$('prequel-loading').hidden=true;if(!initial)hud?.setVisible(true);
 ambient();audioOn();
}
function applyStage(){optionalTask=null;viewer?.hide();quiet=null;$('m00-farewell-reply').hidden=true;
 const s=stageCopy(state.stage,state.hero);world.setCapsuleStage?.(s.id);world.setRadioState?.(s.id,0);construction?.setStage(s.id,0);partner?.releaseScript?.();const wantSibling=!s.adult&&!['repli','evac'].includes(s.id);if(partner&&wantSibling!==siblingShown){siblingShown=wantSibling;partner.attach(scene,staticCollision,state.player,wantSibling,{behind:!!s.reunion||!!s.discovery});}
 $('chapter-label').textContent=s.name.toUpperCase();$('world-clock').textContent=s.clock;$('prequel-date').hidden=false;
 document.body.dataset.epoch=s.adult?'adult':'civil';document.body.dataset.flashback=String(!!s.flashback);equipmentUI();memoryUI();$('prequel-caption').hidden=true;captionUntil=0;
 if(s.id==='school')speak('VESPER','16 novembre 2189. Sept ans avant. La dernière journée d’école.',7);
 if(s.id==='adult-arrival')speak('2196','Sept ans ont passé. Un nouveau refuge permanent prend forme.',7);
 updateHUD(true);ambient();saveCheckpoint(storage,state);
}
function presentLine(){const line=dialogue.lines[dialogue.index];if(!line)return;const duration=campaignVoiceSeconds(prequelVoiceLine(line.speaker,line.text),Math.max(line.seconds||4.5,line.text.length/17+1.6));speak(line.speaker,line.text,duration);cast?.setSpeaker?.(line.speaker);dialogue.until=time+duration+.80;$('dismiss-caption').hidden=true;}
function beginDialogue(s,{after=null}={}){if(s.lines?.length){clearInput();dialogue={lines:s.lines,index:0,until:0,s,after};$('m00-family-photo').hidden=s.id!=='photo';presentLine();updateHUD(true);return;}if(after==='motif'){beginMotif(s,{afterDialogue:true});return;}finishWithQuiet(s);}
function finishWithQuiet(s){$('prequel-caption').hidden=true;captionUntil=0;if(s.silentAfter){quiet={until:time+s.silentAfter};ambient();clearInput();updateHUD(true);return;}void finishInteraction();}
function stepQuiet(){if(quiet&&time>=quiet.until){quiet=null;void finishInteraction();}}
function stepDialogue(){if(!dialogue||time<dialogue.until)return;dialogue.index++;if(dialogue.after==='motif'&&dialogue.s.id==='adult-brief'&&dialogue.index===1){const continuation={...dialogue.s,lines:dialogue.lines.slice(1)};dialogue=null;cast?.setSpeaker?.('');$('prequel-caption').hidden=true;captionUntil=0;beginMotif(continuation);return;}if(dialogue.index<dialogue.lines.length){presentLine();return;}const {s,after}=dialogue;dialogue=null;cast?.setSpeaker?.('');$('m00-family-photo').hidden=true;$('dismiss-caption').hidden=false;viewer?.hide();if(after==='motif'){beginMotif(s,{afterDialogue:true});return;}finishWithQuiet(s);}
function panel(title,prompt,label,{motifMode=false,floor=false,cancel=true}={}){const p=$('m00-action');p.hidden=false;$('m00-action-title').textContent=title;$('m00-action-prompt').textContent=prompt;$('m00-confirm').textContent=label;$('m00-confirm').hidden=false;$('m00-confirm').disabled=false;$('m00-cancel').hidden=!cancel;$('m00-progress').hidden=true;$('m00-action-status').hidden=true;$('m00-motif').hidden=!motifMode;$('m00-action-floor').hidden=!floor;$('m00-action-type').textContent=stageCopy(state.stage,state.hero).flashback?'TILLEULS · SOUVENIR':'VEILLE · INTERACTION';}
function actionPanel(s){const plan=actionFor(s.id,state.hero);if(!plan)return false;action={s,plan,phase:'await',started:0,index:-1};panel(plan.title,plan.prompt,plan.confirm,{floor:s.id==='lift',cancel:plan.cancel});if(s.id==='lift')$('m00-action-floor').textContent='00';clearInput();updateHUD(true);return true;}
function beginMotif(s,{afterDialogue=false}={}){motif={s,phase:'listening',started:time,auto:!!s.motifAuto,afterDialogue};panel('La Veillée',s.id==='home-motif'?'Gabrielle commence, Carla attend la dernière note.':s.id==='adult-brief'?'Le signal contient quatre notes.':'Écoute les trois premières notes.', 'Répondre', {motifMode:true,cancel:false});$('m00-confirm').disabled=true;for(const e of $('m00-motif').children)e.dataset.on='false';clearInput();ambient();soundscape?.motifFirst();updateHUD(true);}
function finishMotif(){const {s,afterDialogue}=motif;motif=null;$('m00-action').hidden=true;if(afterDialogue){finishWithQuiet(s);return;}beginDialogue(s);}
function stepMotif(){if(!motif)return;const els=[...$('m00-motif').children],t=time-motif.started;if(motif.phase==='listening'){for(let i=0;i<3;i++)els[i].dataset.on=String(t>=i*.9);if(t>=2.28){motif.phase='response';$('m00-action-prompt').textContent=motif.auto?(motif.s.id==='adult-brief'?'Quatrième note du signal.':'La dernière note vient de Cara.'):'À toi. Donne la quatrième note.';if(motif.auto){motif.phase='fourth';motif.started=time;soundscape?.motifFourth();els[3].dataset.on='true';$('m00-confirm').hidden=true;}else $('m00-confirm').disabled=false;}}else if(motif.phase==='fourth'&&t>=1.05)finishMotif();}
function confirmAction(){if(paused||transitioning)return;if(motif){if(motif.phase!=='response')return;motif.phase='fourth';motif.started=time;soundscape?.motifFourth();$('m00-motif').children[3].dataset.on='true';$('m00-confirm').hidden=true;return;}if(!action||action.phase!=='await')return;action.phase='run';action.started=time;action.index=-1;$('m00-confirm').hidden=$('m00-cancel').hidden=true;$('m00-progress').hidden=$('m00-action-status').hidden=false;cue(action.plan.sound);if(action.s.id==='lift')liftOverride=0;}
function cancelAction(){if(!action||action.phase!=='await')return;action=null;liftOverride=null;$('m00-action').hidden=true;updateHUD(true);}
function stepAction(dt){if(action?.phase==='farewell'){stepFarewell();return;}if(action?.phase==='capsule-wait'||action?.phase==='capsule-open'){stepCapsule(dt);return;}if(!action||action.phase!=='run')return;const {plan,s}=action,e=time-action.started,p=progressOf(plan,e);world.setRadioState?.(s.id,p.progress);construction?.setStage(s.id,p.progress);$('m00-action-status').textContent=p.label;$('m00-progress').setAttribute('aria-valuenow',String(Math.round(p.progress*100)));$('m00-progress').firstElementChild.style.width=(p.progress*100)+'%';if(p.index!==action.index){action.index=p.index;cue(plan.segments[p.index]?.sfx);}if(s.id==='farewell'&&e>=2.7){$('m00-confirm').hidden=false;$('m00-confirm').disabled=true;$('m00-confirm').textContent='Répondre · trop tard';}if(s.id==='lift')$('m00-action-floor').textContent=String(liftFloor(Math.max(0,Math.min(1,(e-1.55)/4.2)))).padStart(2,'0');if(!p.done)return;action=null;$('m00-action').hidden=true;if(s.id==='photo')$('m00-family-photo').hidden=false;if(s.motifAuto){if(s.motifAfterDialogue)beginDialogue(s,{after:'motif'});else beginMotif(s);return;}beginDialogue(s);}
function beginFarewell(s){clearInput();const g=world.glassTarget;if(!world.setAmbulanceProgress||!Array.isArray(g))throw new Error('Baie et ambulance de départ manquantes');world.setAmbulanceProgress(0);world.setFarewellAnimation?.(0);action={s,phase:'farewell',started:time,spoken:-1,fromYaw:state.player.yaw,fromPitch:state.player.pitch};$('m00-farewell-reply').hidden=true;updateHUD(true);}
function stepFarewell(){const e=time-action.started,p=state.player,g=world.glassTarget,dx=g[0]-p.x,dz=g[2]-p.z;const yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(g[1]-age(),Math.hypot(dx,dz));if(e<.8&&!reduced){const u=Math.min(1,e/.8);const smooth=u*u*(3-2*u);p.yaw=action.fromYaw+Math.atan2(Math.sin(yaw-action.fromYaw),Math.cos(yaw-action.fromYaw))*smooth;p.pitch=action.fromPitch+(pitch-action.fromPitch)*smooth;}if(reduced&&!action.cameraAligned){action.cameraAligned=true;p.yaw=yaw;p.pitch=pitch;}else if(!reduced&&e>=.8&&!action.cameraAligned){action.cameraAligned=true;p.yaw=yaw;p.pitch=pitch;}
 const departAt=3.2,duration=world.ambulanceDuration||4.2;world.setAmbulanceProgress(clamp((e-departAt)/duration,0,1));world.setFarewellAnimation?.(Math.max(0,e-1.8));if(e>=departAt&&!action.departSound){action.departSound=true;cue('street',{duration:4.2,gain:.21});}
 if(e>=.2&&action.spoken<0){action.spoken=0;$('dismiss-caption').hidden=true;speak('MÈRE','À cinq heures. Je viens vous chercher à cinq heures.',3.1);}
 if(e>=2.6&&action.spoken<1){action.spoken=1;speak('CARLA','À demain…',1.8);}
 if(e>=departAt+1){const b=$('m00-farewell-reply');b.hidden=false;b.disabled=true;b.textContent=e<departAt+1.9?'Répondre…':'Trop tard';}
 if(e<departAt+duration+.6)return;const s=action.s;action=null;$('m00-farewell-reply').hidden=true;$('dismiss-caption').hidden=false;finishWithQuiet(s);}
async function beginCapsule(s){clearInput();const owner=capsuleOwner(s.id),self=owner===state.hero;const a=world.data.anchors,at=a[s.capsule==='rose'?'ROSE_INTERACT':'BLUE_INTERACT'];if(!at||!owner)throw Error('Ancrage capsule Blender manquant');const goal={x:at[0],z:at[2],r:.24,aim:{x:at[0],z:at[2]-1.4}};if(!self){if(!await partner?.ready){partner?.releaseScript?.();speak('PRÉQUEL','Le personnage n’a pas pu être chargé. Reprends le point de contrôle.',5);return;}partner?.scriptTo?.(goal);}action={s,phase:self?'capsule-open':'capsule-wait',started:time,goal,owner,fromYaw:state.player.yaw,fromPitch:state.player.pitch};updateHUD(true);}
function stepCapsule(dt){const a=action,s=a.s,owner=a.owner.toUpperCase();if(a.phase==='capsule-wait'){if(!partner?.atScript?.()){if(time-a.started>16){partner?.releaseScript?.();action=null;speak('PRÉQUEL','Dégage le passage près de la capsule et appelle de nouveau '+owner+'.',5);updateHUD(true);}return;}a.phase='capsule-open';a.started=time;}const e=time-a.started,detail=world.capsuleStats()?.[s.capsule],duration=detail?.duration||2.8;if(!a.soundPlayed){a.soundPlayed=true;cue('click',{gain:.18});}world.setCapsule(s.capsule,clamp(e/duration,0,1));if(!reduced){const p=state.player,aim=world.data.anchors[s.capsule==='rose'?'ROSE_HAND_TARGET':'BLUE_HAND_TARGET']||[a.goal.x,1.05,a.goal.z-1.4],dx=aim[0]-p.x,dz=aim[2]-p.z,yaw=Math.atan2(-dx,-dz),pitch=Math.atan2(aim[1]+.65*capsuleReveal(e/duration)-age(),Math.hypot(dx,dz));if(e<.9){const u=Math.min(1,e/.9);p.yaw=a.fromYaw+Math.atan2(Math.sin(yaw-a.fromYaw),Math.cos(yaw-a.fromYaw))*u;p.pitch=a.fromPitch+(pitch-a.fromPitch)*u;}else{p.pitch+=(pitch-p.pitch)*prequelDamping(.10,dt);}}if(e<duration+1.15)return;action=null;partner?.releaseScript?.();beginDialogue(s);}
async function showWaitingWatch(s){retain('watch');memoryUI();void partner?.setMemory(memories);if(!scene.children.includes(camera))scene.add(camera);void viewer?.show('watch-0500',camera);beginDialogue(s);}
async function interact(){if(action||motif){confirmAction();return;}if(optionalTask==='seek'&&Math.hypot(state.player.x-hideSpot.x,state.player.z-hideSpot.z)<=hideSpot.r){optionalInteraction();return;}if(!valid()||!readyToAct(state.stage,state.hero,state.player))return;optionalTask=null;const s=stageCopy(state.stage,state.hero);if(s.lift==='open'&&state.player.z>-6.15&&s.id!=='lobby')return;if(s.lift==='open'&&partner?.stats().ready&&!partner.stats().insideCabin){speak('ASCENSEUR','Attends que '+(state.hero==='ghju'?'LYLU':'GHJU')+' soit dans la cabine.',2.5);return;}if(s.motif){beginMotif(s);return;}if(s.farewell){beginFarewell(s);return;}if(s.capsule){await beginCapsule(s);return;}if(s.id==='waiting'){await showWaitingWatch(s);return;}if(actionPanel(s))return;beginDialogue(s);}
async function finishInteraction(){
 const current=state.stage;clearInput();if(STAGES[current].keepsake)retain(STAGES[current].keepsake);if(STAGES[current].id==='home-exit'){retain('bracelet');retain('button');}void partner?.setMemory(memories);
 if(!advance(state))return;
 saveCheckpoint(storage,state);
 if(state.finished){
  active=false;paused=false;pauseAudio();hud?.setVisible(false);pause?.setVisible(false);
  $('prequel-caption').hidden=$('equipment').hidden=$('prequel-date').hidden=$('prequel-dot').hidden=true;
  $('complete').hidden=false;const to=continuationTarget(storage,{hero:state.hero,quality,renderer:params.get('renderer')});$('next-story').textContent=to?.includes('screen=chapters')?'Voir le film →':'Le film, puis la vallée →';document.body.classList.remove('en-jeu');touch?.root?.setAttribute('hidden','');
  return;
 }
 const next=STAGES[state.stage];if(next.space!==zone||STAGES[current].cutAfter){const fade=$('m00-fade');fade.hidden=false;fade.dataset.on='true';transitioning=true;await new Promise(r=>setTimeout(r,reduced?1:360));}if(STAGES[current].cutAfter){transitioning=true;pauseAudio();showLoading('','');$('prequel-loading').classList.add('m00-silence');await new Promise(r=>setTimeout(r,3700));$('prequel-loading').classList.remove('m00-silence');}
 if(next.space!==zone||STAGES[current].cutAfter){
  try{await loadZone(next.space);}catch(err){console.error(err);errorScreen('Le décor n’a pas pu être chargé. Le point de contrôle est conservé.');return;}
 }
 if(next.blackout&&state.hero==='lylu'&&!STAGES[current].blackout)state.using=true;
 applyStage();$('m00-fade').dataset.on='false';setTimeout(()=>$('m00-fade').hidden=true,360);
}
function togglePause(){if(!pause||!active||transitioning)return;pause.isOpen?pause.hide():pause.show();}
async function restore(){
 if(!state||transitioning)return;const before=zone;optionalTask=null;viewer?.hide();action=null;motif=null;quiet=null;$('m00-farewell-reply').hidden=true;liftOverride=null;$('m00-action').hidden=true;dialogue=null;$('m00-family-photo').hidden=true;$('dismiss-caption').hidden=false;clearInput();restartCheckpoint(state);state.finished=false;paused=false;active=true;
 if(before!==STAGES[state.stage].space||before==='lobby'||before==='farewell'||before==='capsules')await loadZone(STAGES[state.stage].space);
 else validSpawn();
 applyStage();audioOn();
}
function bind(){
 pad=createPinkWarsInput();
 touch=createPinkWarsTouch(canvas,{swipeLook:true,lookSurface:document,canStartLook:e=>canLook()&&!e.target?.closest?.('button,a,input,select,textarea,[role="button"],#m02-move,#prequel-caption'),onInteract:interact});
 hud=mountCombatHud({characterId:state.hero,onAction:k=>{if(k==='interact')void interact();}});
 hud.root.setAttribute('aria-label','HUD de campagne · Préquel civil');
 hud.setCompanionAvailable(false);hud.setVisible(true);
 pause=createPauseMenu({title:'Le jour de la Chute',canOpen:()=>active&&!state.finished&&!transitioning,
  onPause:()=>{paused=true;if(motif?.phase==='listening')motif.replay=true;clearInput();pauseAudio();},
  onResume:()=>{paused=false;previous=0;audioOn();if(motif?.replay){motif.replay=false;motif.started=time;for(const e of $('m00-motif').children)e.dataset.on='false';soundscape?.motifFirst();}},onCheckpoint:()=>void restore().catch(()=>errorScreen('Point de contrôle indisponible.')),
  onRestart:()=>{state=createState(state.hero,0);saveCheckpoint(storage,state);const u=new URL(location.href);u.searchParams.set('character',state.hero);u.searchParams.set('resume','0');location.replace(u);},onHome:()=>location.assign('./index.html?screen=chapters')});
 pause.setVisible(true);requestAnimationFrame(positionEquipment);
 document.addEventListener('keydown',e=>{
  if(!active)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys.add(e.code);if(e.repeat)return;if((action||motif)&&(e.code==='KeyF'||e.code==='KeyE')){confirmAction();return;}if(!valid())return;audioOn();
  if(e.code==='KeyF'||e.code==='KeyE')void interact();
  if(e.code==='KeyR'||e.code==='KeyL')useEquipment();
 },true);
 document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clearInput);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(active&&!paused&&!transitioning)pause.show();pauseAudio();}});
 canvas.addEventListener('pointerdown',e=>{audioOn();if(e.pointerType!=='mouse'||e.button!==0||!canLook()||document.pointerLockElement===canvas)return;
  mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}try{const a=canvas.requestPointerLock?.();a?.catch?.(()=>{});}catch{}});
 canvas.addEventListener('pointermove',e=>{if(mouseDrag?.id!==e.pointerId||!canLook()||document.pointerLockElement===canvas)return;rotate((e.clientX-mouseDrag.x)*.003,(e.clientY-mouseDrag.y)*.0027);mouseDrag.x=e.clientX;mouseDrag.y=e.clientY;});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(mouseDrag?.id===e.pointerId)mouseDrag=null;});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&canLook())rotate(e.movementX*.003,e.movementY*.0027);});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();errorScreen('Le contexte WebGL a été perdu. Reprends le point de contrôle.');},{once:true});
 if(renderer)renderer.onDeviceLost=()=>errorScreen('Le moteur graphique a été interrompu. Reprends le point de contrôle.');
}
function lookOnly(dt,c){const st=touch.state,orbit=touch.step(dt);rotate(c.lookX*dt+st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD,c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH);st.lookDX=st.lookDY=0;}
function move(dt,c){
 const p=state.player,st=touch.state;lookOnly(dt,c);
 const travelled=prequelMove(collision,p,dt,c.moveX+st.x,c.moveZ+st.z,c.sprint||st.sprint,c.gamepadMoving?c.gamepadRunBlend:0);
 const hit=cadence.advance(dt,{...travelled,hero:state.hero,adult:!!STAGES[state.stage].adult});
 if(hit&&steps&&audio?.state==='running')steps.play(prequelFloor(zone,p),{destination:soundscape?.stepOutput||audio.destination,...hit});
 if(c.interact){if(!readyToAct(state.stage,state.hero,p)&&!$('m00-optional').hidden&&!$('m00-optional').disabled)optionalInteraction();else void interact();}
 if(c.reload)useEquipment();
 // There are no combat weapons as a child: optional story actions stay
 // reachable without taking R1 away from the principal objective.
 if(c.melee&&!$('m00-optional').hidden&&!$('m00-optional').disabled)optionalInteraction();
 if(c.next&&!$('m00-inspect').hidden)void inspectMemory();
}
// The prequel uses an authored walk grid rather than campaign AABBs.
function prequelOpticalOccluded(a,b){
 if(!collision)return true;const d=Math.hypot(b.x-a.x,b.z-a.z);
 if(d<.15)return false;const t=1-Math.min(.20,d*.15)/d;
 return !lineFree(collision,a,{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},.01);
}
function frame(now){
 if(disposed||failed)return;raf=requestAnimationFrame(frame);
 const dt=previous?prequelClock((now-previous)/1000):1/60;previous=now;
 if(!active||transitioning||!renderer||!scene||document.hidden){cadence.reset();return;}
 try{
  const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
  if(c.pause)togglePause();
  if(!paused){time+=dt;zoneTime+=dt;stepAction(dt);stepMotif();stepDialogue();stepQuiet();if(valid())move(dt,c);else if(canLook()){cadence.reset();lookOnly(dt,c);}else{cadence.reset();touch.releaseLook();if(c.interact&&(action||motif))confirmAction();}optionalUI();if(time-lastSound>.35){lastSound=time;ambient();}if(!transitioning&&active){poseView();updateHUD();if(!dialogue&&captionUntil&&time>=captionUntil){$('prequel-caption').hidden=true;captionUntil=0;}}}
  if(!renderBusy&&!transitioning&&active&&!document.hidden){
   updateCampaignOptics(T,renderer,scene,camera,{enabled:!paused&&!state?.finished&&!renderer.xr?.isPresenting,occluded:prequelOpticalOccluded});
   const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){renderBusy=true;renderPending=Promise.resolve(r).catch(e=>{console.error(e);errorScreen('Le rendu a été interrompu. Le point de contrôle est sauvegardé.');}).finally(()=>{renderBusy=false;renderPending=null;});}
  }
 }catch(e){console.error('Préquel jouable',e);errorScreen('La scène a rencontré une erreur. Reprends le point de contrôle.');}
}
async function start(index){
 if(state)return;state=createState(selected,index);memories=readMemories();optionalDone=memories.has('bracelet');viewer=createMemoryViewer(T);audioOn();void soundscape?.preload('motif');
 $('prequel-menu').hidden=true;$('pw-native-load').value=.08;showLoading('Vesper · 2189','Initialisation du moteur graphique');
 await drawSoon();
 try{
  profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,params.get('renderer')==='webgl');
  profile.maxPixels=Math.min(profile.maxPixels,profile.phone?750000:1550000);profile.antialias=!profile.phone&&profile.antialias;
  const made=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile,timeout:6000});canvas=made.canvas;renderer=made.renderer;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
  await loadZone(STAGES[state.stage].space,{initial:true});
  bind();document.body.classList.add('en-jeu');active=true;applyStage();audioOn();raf=requestAnimationFrame(frame);
  window.__PW_PREQUEL=Object.freeze({snapshot:()=>({hero:state.hero,stage:state.stage,id:STAGES[state.stage].id,space:zone,time,zoneTime,footsteps:{...cadence.stats(),audio:steps?.stats()},player:{...state.player},equipment:state.equipment,using:state.using,active,paused,finished:state.finished,dialogue:!!dialogue,action:action?.s?.id||null,actionPhase:action?.phase||null,motif:motif?.phase||null,quiet:!!quiet,farewell:world?.farewellStats?.()||null,capsules:world?.capsuleStats?.()||null,radio:world?.radioStats?.()||null,construction:construction?.stats()||null,memories:[...memories],audio:soundscape?.stats(),liftOpen,companions:companions.length,cast:cast?.stats(),partner:partner?.stats(),viewer:viewer?.stats(),route:route.length,collision:collision.stats(),renderer:rendererBackend(renderer)}),interact});
 }catch(e){console.error(e);errorScreen('Le moteur 3D ou le décor n’est pas disponible sur cet appareil.');}
}
// Explicit restart/recovery links may start the requested checkpoint without
// changing the campaign hero or its independent progression.
if(params.has('resume')){const p=readPrequelProgress(storage,selected);if(params.get('resume')==='1'&&p.finished)showSavedComplete(p);else void start(params.get('resume')==='1'?p.stage:0);}
window.addEventListener('pagehide',e=>{
 if(e.persisted){clearInput();pauseAudio();return;}
 disposed=true;cancelAnimationFrame(raf);clearInput();pauseAudio();prequelVoice.dispose();steps?.dispose?.();soundscape?.dispose();partner?.dispose();viewer?.hide();construction?.dispose();world?.dispose();hud?.dispose();pause?.dispose();cast?.dispose();for(const c of companions)c.model.dispose();if(renderer)disposeCampaignOptics(renderer);renderer?.dispose?.();
});
