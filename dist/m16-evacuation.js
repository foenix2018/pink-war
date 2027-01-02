import {installPWColorGrade} from './pw-color-grade.js';
import {loadGoelandFlight,spinGoeland} from './goeland.js?v=1';
// Séquence narrative sous-titrée, sans doublage (direction validée le 29 décembre).
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createM18Rendu} from './m18-rendu.js';
import {makeEvacScene} from './m16-evacuation-scene.js?v=shared-plan-v76';
import {groundSample} from './m16-layout.js?v=shared-navigation-v76';
import {createElectricPortalSet} from './electric-portal.js';
import {createLaserFX} from './laser-fx.js';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
import {createSurfaceSteps} from './surface-steps.js';
import {loadPortalSamples,playPortalLaser} from './portal-laser-audio.js';
import {loadRealLaserSample,loadCombatSamples,playLaserShot,playEnemyShot} from './laser-sound.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {createEnemyFactory} from './enemies.js';
import {createCompanionModel} from './companion-model.js';
import {creerSonsChute} from './ile-reacteurs.js';
import {evacPlan,EVAC_DURATION,localWorld,PORTAL_SITES} from './m16-evacuation-plan.js?v=91-shaheen';
import {readEvacuation,markEvacuationSeen,readEvacuationMediaTime,markEvacuationMediaTime} from './m16-evacuation-route.js?v=85';
import {addHideoutDebrief} from './hideout-links.js';
import {starterWeaponIndex} from './game-logic.js';
import './desktop-input.js';
import {menuPadRegister} from './menu-pad-navigation.js';

const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),state=readEvacuation({search:location.search});
const capture=q.get('capture')==='1'&&!state.mission, mobile=/iPhone|iPad|Android/i.test(navigator.userAgent);
document.body.classList.toggle('capture',capture);
const setLoad=(v,text)=>{$('progress').value=v;$('loading-text').textContent=text;};
let ended=false,renderer,scene,root,camera,art,rendu,aircraft,harnesses,portals,laser,mist,robots=[],actors=[],spheres=[],audio=null,sons=null,footsteps=null,raf=0,t=0,last=0;
const UP=new T.Vector3(0,1,0),Y=new T.Vector3(0,1,0);
const world=(x,y,z)=>new T.Vector3(...localWorld(x,y,z));
const heard=new Set();
let sound=true;try{sound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
let lastCaption=null;
function audioStart(){if(!sound||capture||ended)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();sons=creerSonsChute(()=>audio);void sons.preparer();footsteps=createSurfaceSteps(audio,{surfaces:["concrete","metal"]});void footsteps.load();void loadPortalSamples(audio);void loadRealLaserSample(audio);void loadCombatSamples(audio);}void audio.resume().catch(()=>{});}catch{}}
document.addEventListener('pointerdown',audioStart,{once:true,capture:true});
function finish(){
 if(ended)return;ended=true;cancelAnimationFrame(raf);sons?.arreter();footsteps?.dispose();void audio?.close?.().catch(()=>{});$('evac-actions').hidden=true;$('loading').hidden=true;$('sub').hidden=true;$('fade').style.opacity=1;
 renderer?.dispose();renderer?.forceContextLoss?.();
 if(state.mission){
  markEvacuationSeen();const game={nano:{profile:{equippedSuit:state.suit}},weaponIndex:state.weapon};
  addHideoutDebrief($('result'),{level:16,characterId:state.character,game,record:false});if(!$('result').open)$('result').showModal();
 }else $('replay').hidden=false;
}
$('skip').onclick=finish;menuPadRegister($('evac-actions'),{back:finish,options:finish});$('again').onclick=()=>location.reload();
document.addEventListener('keydown',e=>{if(!ended&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();finish();}});
window.addEventListener('pagehide',()=>{if(!ended)markEvacuationMediaTime(state,t);cancelAnimationFrame(raf);sons?.arreter();footsteps?.dispose();void audio?.close?.().catch(()=>{});});
function resize(){if(!renderer||!camera)return;const w=innerWidth,h=innerHeight>w?Math.round(w*9/16):innerHeight;renderer.setPixelRatio(capture?1:Math.min(devicePixelRatio,mobile?1:1.5,1600/Math.max(w,h)));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);
const metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),armor:metal(0xb64472),armorLight:metal(0xdec3cf),steel:metal(0x39464d),rose:glow(0xff7bab),pale:glow(0xe4f0ff),violet:glow(0x7d89ef),monster:metal(0x41494f),monsterFace:metal(0x12161a)};
// Original harnais is duplicated from the actual Blender drone; use the
// existing island sling cable dimensions/renderer.
function fitHarness(){
 const original=aircraft.pieces.get('harnais');if(!original)throw Error('Harnais Shaheen absent');
 const material=new T.MeshStandardMaterial({color:0x2a2d33,roughness:.62,metalness:.55}),geometry=new T.CylinderGeometry(.014,.014,1,8);
 return [-.78,.78].map((x,i)=>{
  const group=i===0?original:original.clone(true);if(i)aircraft.group.add(group);
  group.name='Shaheen / harnais '+(i===0?'GHJU':'LYLU');
  const cables=[-1,1].map(s=>{const mesh=new T.Mesh(geometry,material);aircraft.group.add(mesh);return {s,mesh};});
  return {x,group,cables};
 });
}
function applyDrone(plan){
 const d=plan.aircraft;aircraft.group.position.copy(world(d.x,d.y,d.z));aircraft.group.rotation.set(d.pitch,0,d.roll);aircraft.group.updateMatrixWorld(true);
 spinGoeland(aircraft,d.rotor);
 for(const h of harnesses){
  // Let both straps settle at the actual terrace height before lift-off.
  const target=world(h.x,d.y-5,d.z);
  const local=aircraft.group.worldToLocal(target.clone());
  h.group.position.copy(local);h.group.rotation.set(-d.pitch,0,-d.roll);h.group.visible=plan.t>9.4;h.group.updateWorldMatrix(true,true);
  for(const {s,mesh} of h.cables){const a=new T.Vector3(h.x+s*.22,.10,.06),b=h.group.position.clone().add(new T.Vector3(s*.23,.66,.06)),delta=a.clone().sub(b);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.scale.set(1,delta.length(),1);mesh.quaternion.setFromUnitVectors(UP,delta.normalize());mesh.visible=h.group.visible;}
 }
}
function tiltHead(model,yaw){
 const head=model.actor.bone('Head');if(!head)return;
 const parent=head.parent.getWorldQuaternion(new T.Quaternion());
 const axis=Y.clone().applyQuaternion(parent.invert());head.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,yaw));head.updateWorldMatrix(false,true);model.actor.skeleton.update();
}
function poseHero(a,plan,dt,i){
 const m=actors[i].model,prior=m.root.position.clone(),rootPos=world(a.x,a.y,a.z);
 // Airborne feet remain carried with the same aircraft path; no teleport.
 m.root.position.copy(rootPos);m.root.rotation.set(0,a.yaw,0,'YXZ');m.root.visible=!["portails","armee"].includes(plan.shot);
 const moving=a.walking,speed=moving?(a.speed??Math.min(3.4,prior.distanceTo(rootPos)/Math.max(dt,.001))):0;
 const grip=a.grip,h=harnesses[i];
 let fall=null;
 if(grip>.001){
  const contacts=[.23,-.23].map(x=>h.group.localToWorld(new T.Vector3(x,.14,.065)).toArray());
  fall={w:grip,poids:{suspendu:1},temps:plan.t,vent:.06+.14*(a.y>0),virage:0,sol:false,gripTargets:contacts,gripMix:grip,suspensionBlend:Math.min(1,Math.max(0,(plan.t-16.7)/.8))};
 }
 m.animate(plan.t,moving,0,0,0,dt,{campaignClock:true,moving,speed,velocity:{x:0,y:0,z:speed},airborne:a.y>.015,verticalSpeed:a.y>0?2:0,jetpack:false,sprint:moving,ground:groundSample,fall,bareHead:false});
 tiltHead(m,a.headYaw);
 const s=spheres[i],p=plan.spheres[i];s.root.position.copy(world(p.x,p.y,p.z+.05*Math.sin(plan.t*2+i)));s.root.visible=m.root.visible;s.root.rotation.y=p.shoot?Math.PI:a.yaw;s.model.update?.(dt,{flight:moving||a.y>0,active:true});
}
function poseHorde(plan){
 for(const [i,r] of plan.robots.entries()){const o=robots[i];o.visible=r.visible;if(!o.visible)continue;o.position.copy(world(r.x,0,r.z));o.position.y=groundSample(o.position.x,o.position.z);o.rotation.y=r.yaw;o.userData.animate?.(plan.t,r.phase,plan.t<18,{hp:100,vx:0,vz:1.55,awareness:1},plan.t);}
}
// Deterministic cinematic visual effects using only existing game portal and laser renderers.
// No change to gameplay enemy logic, projectile or weapon behavior.
function effects(plan,dt){
 const t=plan.t,sites=PORTAL_SITES.filter(p=>t>=p.start&&t<5.4+p.start).map(p=>{const v=world(p.x,0,p.z);return {id:p.id,x:v.x,y:groundSample(v.x,v.z),z:v.z,yaw:0,openedAt:p.start};});
 portals.sync(sites,t,t);
 if(audio?.state==="running"&&!capture&&footsteps){
  const step=(surface,slot,interval,start,end,volume,pan=0)=>{
   if(t<start||t>=end)return;const n=Math.floor((t-start)/interval),id="pas-"+slot+"-"+n;
   if(!heard.has(id)&&footsteps.play(surface,{destination:audio.destination,foot:n,volume,panValue:pan,speed:5.5,variant:n}))heard.add(id);
  };
  step("metal","ord",.28,2.95,13.3,t<5.2?.048:.032);
  step("concrete","ghju",.34,5.15,13.35,.087,-.25);
  step("concrete","lylu",.34,5.31,13.35,.087,.25);
 }
 if(audio?.state==="running"&&!capture)for(const site of sites)if(!heard.has(site.id)){heard.add(site.id);playPortalLaser(audio,"open",{source:site,listener:camera.position,gain:.65});}
 const bolts=[],point=v=>({x:v.x,y:v.y,z:v.z});
 function shot(id,from,to,phase,color,hostile){
  const delta=to.clone().sub(from),p=from.clone().lerp(to,phase);
  bolts.push({id,...point(p),originX:from.x,originY:from.y,originZ:from.z,vx:delta.x,vy:delta.y,vz:delta.z,weapon:hostile?'enemy':'r9',form:hostile?'synth':null,hostile,color});
  if(audio?.state==="running"&&!capture&&!heard.has(id)&&phase<.25){heard.add(id);if(hostile)playEnemyShot(audio,{form:"synth",source:point(from),listener:camera.position});else playLaserShot(audio,"r9",.42);}
  if(phase<.12)laser.shot({type:hostile?'enemy-shot':'companion-shot',origin:point(from),bulletId:id,weapon:hostile?'enemy':'r9',form:hostile?'synth':null,hostile,color,...(hostile&&plan.shot==='plongee'?{discharge:'bastion',beamTo:point(to)}:{})});
 }
 if(t>=10.3&&t<16.75)for(let i=0;i<2;i++){
  const p=plan.spheres[i],sphere=spheres[i],origin=sphere.model.core.getWorldPosition(new T.Vector3());
  const r=plan.robots[(Math.floor((t-10.3)*2.6)+i*4)%plan.robots.length],target=world(r.x,1.05,r.z);
  sphere.root.lookAt(target);sphere.root.updateMatrixWorld(true);sphere.model.core.getWorldPosition(origin);
  const a=(t-10.3)*2.45+i*.46,phase=a%1;
  if(phase<.76)shot('g'+i+'-'+Math.floor(a),origin,target,phase/.76,p.color,false);
 }
 // Enemy return fire is stylized, scripted and visibly misses the escaping craft.
 if(t>=15.4)for(let i=0;i<7;i++){
  const r=plan.robots[i*2],a=(t-15.4)*1.3+i*.27,phase=a%1;
  if(phase>.62)continue;
  const from=world(r.x,1.34,r.z),target=world((i%3-1)*3.1,plan.aircraft.y+1.0+(i%2?1.7:-1.6),plan.aircraft.z+1.5+(i%2?2:-2));
  shot('e'+i+'-'+Math.floor(a),from,target,phase/.62,0xff5436,true);
 }
 laser.update(bolts,dt);return {portals:sites.length,bolts:bolts.length,cover:bolts.filter(b=>!b.hostile).length,enemy:bolts.filter(b=>b.hostile).length};
}
const look=new T.Vector3();
function drawAt(time,dt=1/25){
 const plan=evacPlan(time);applyDrone(plan);for(const [i,a] of plan.actors.entries())poseHero(a,plan,dt,i);poseHorde(plan);
 camera.position.copy(world(...plan.cam));look.copy(world(...plan.look));
 if(plan.shot==='ghju'||plan.shot==='lylu'){
  const i=plan.shot==='ghju'?0:1,head=actors[i].model.jointPositions().head;look.y=head.y-.055;camera.position.y=head.y+.12;
 }
 document.body.classList.toggle("helmet-shot",plan.shot==="ghju"||plan.shot==="lylu");camera.lookAt(look);camera.fov=plan.fov;camera.updateProjectionMatrix();
 const vfx=effects(plan,dt);art.update(plan.t,camera);mist.update(plan.t,camera,{enabled:plan.shot==='plongee',reduced:false});scene.fog.density=plan.shot==='plongee'?.009:.0042;rendu.temps.value=plan.t;renderer.render(scene,camera);
 if(plan.line!==lastCaption){lastCaption=plan.line;
  if(plan.line){$('sub').hidden=false;$('sub').replaceChildren();const b=document.createElement('b');b.style.color=['GHJU','GABY'].includes(plan.line.who)?'#ff8fc2':'#80cfff';b.textContent=plan.line.who;$('sub').append(b,document.createTextNode(plan.line.text));}else $('sub').hidden=true;
 }
 $('fade').style.opacity=plan.fade;sons?.suivre({vitesse:plan.t>17?9:0,drone:Math.min(.62,.10+plan.t*.04)});
 return {shot:plan.shot,t:plan.t,aircraft:aircraft.group.position.toArray(),heroes:actors.map(a=>{const j=a.model.jointPositions();return {root:a.model.root.position.toArray(),head:j.head.toArray(),left:j.leftWrist.toArray(),right:j.rightWrist.toArray(),helmet:a.model.shadowUnit.helmet?.anchor?.visible,level:a.model.equipmentLevel};}),gripTargets:harnesses.map(h=>[.23,-.23].map(x=>h.group.localToWorld(new T.Vector3(x,.14,.065)).toArray())),robotCount:robots.filter(o=>o.visible).length,vfx,render:{...renderer.info.render}};
}
function frame(now){
 if(ended)return;raf=requestAnimationFrame(frame);if(document.hidden){last=0;return;}
 const elapsed=last?Math.max(0,(now-last)/1000):1/60;last=now;t=Math.min(EVAC_DURATION,t+elapsed);
 try{drawAt(t,Math.min(.08,elapsed));if(t>=EVAC_DURATION)finish();}catch(e){console.error('Shaheen / rendu',e);finish();}
}
async function boot(){
 try{
  renderer=new WebGLRenderer({canvas:$('world'),antialias:!mobile,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:capture});
  installPWColorGrade(renderer,{three:T});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();finish();});
  camera=new T.PerspectiveCamera(50,1,.05,1100);scene=new T.Scene();scene.background=new T.Color(0x202b3e);scene.fog=new T.FogExp2(0x48566b,.0042);scene.add(camera);resize();
  const sun=new T.DirectionalLight(0xacc6ef,2.1);sun.position.set(105,50,80);const fill=new T.HemisphereLight(0x9bbde5,0x38332d,1.56),face=new T.DirectionalLight(0xffdfca,1.4);face.position.copy(world(0,5,-12));face.target.position.copy(world(0,1,-5));scene.add(sun,fill,face,face.target);
  art=await makeEvacScene(T,scene);if(ended)return;
  root=new T.Group();root.name='Shaheen / extraction';scene.add(root);rendu=createM18Rendu(T,root,{compact:true,dossier:'m19-ile',renderer,niveaux:false});rendu.reste.setRGB(.46,.40,.50);
  aircraft=await loadGoelandFlight(T,rendu);if(ended)return;
  // La trajectoire de sortie longe +Z. Les deux sphères couvrent déjà
  // GHJU et LYLU à l’extérieur du transport dans cette séquence.
  if(aircraft.goeland){
   const transport=aircraft.goeland.root;
   transport.rotation.y=Math.PI/2;
   for(const name of ['Gaby','Cara'])transport.getObjectByName(name).visible=false;
  }
  harnesses=fitHarness();
  portals=createElectricPortalSet(T,scene,{height:3.5,poolSize:3,low:true,webgpu:false});
  laser=createLaserFX(T,scene,{low:true});
  mist=createLocalAtmosphere(T,scene,[[-6,4,0],[6,5,8],[-4,8,19],[7,10,26]].map(p=>({kind:'mist',at:localWorld(...p),size:18,spread:6,rise:3,opacity:.46,range:105,wind:[7,4],count:5})),{low:true});
  setLoad(.49,'GHJU et LYLU…');
  const texture=createRefugeHeroTextureLoader(T,640);
  for(const id of ['ghju','lylu']){
   const rig=await installPinkWarsSoldier(T,scene,id,mats,{loadHeroTexture:texture});if(ended){rig.dispose();return;}const m=rig.model,level=id===state.character?state.suit:state.partnerSuit;
   m.setWeapon(state.mission&&id===state.character?state.weapon:starterWeaponIndex(id));m.setLevel(level);actors.push(rig);
   const sh=m.shadowUnit;await Promise.allSettled([sh.gear.ready,sh.astra?.ready,sh.suit.ready,sh.helmet?.ready,sh.ultimate?.ready,sh.airBoots?.ready].filter(Boolean));if(ended){rig.dispose();return;}
   const companionRoot=new T.Group();scene.add(companionRoot);spheres.push({root:companionRoot,model:createCompanionModel(T,companionRoot,id==='ghju')});
  }
  setLoad(.81,'La horde…');const factory=createEnemyFactory(mats,{detail:'low'});
  for(const r of evacPlan(0).robots){const o=factory.create(false,true,r.form);scene.add(o);robots.push(o);}
  setLoad(.96,'Derniers préparatifs…');t=capture?0:readEvacuationMediaTime(state);drawAt(t);if(ended)return;
  $('loading').hidden=true;
  if(capture){window.__PW_EVAC={duration:EVAC_DURATION,renderAt:drawAt,stats:()=>({duration:EVAC_DURATION,ready:true,mission:state.mission,aircraft:aircraft.group.name,parkedBlenderMatches:art.matched,actors:actors.map(a=>a.character.id),robots:robots.length,state})};}
  else {audioStart();raf=requestAnimationFrame(frame);}
 }catch(e){if(ended)return;console.error('Shaheen / préparation',e);$('loading-text').textContent='La séquence ne peut pas être affichée. Passer pour accéder au compte rendu.';$('progress').hidden=true;if(capture)window.__PW_EVAC_ERROR=String(e);}
}
if(state.mission&&state.seen)finish();else void boot();
