import {armorSurface,armorImpulse,createThermalMarks,siegeKick} from './armor-contact-lab.js';
import {robotTargetSpheres} from './enemy-combat.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {projectileContact} from './projectile-contact.js';
import {loadCombatSamples,loadRealLaserSample,playLaserImpact,playLaserShot,setLaserAudioEnabled} from './laser-sound.js';
import {createArmorFeedback} from './armor-feedback.js';
import {CHARGE_RADIUS} from './armor-combat.js';
import {GROZA_GRENADE,traceEnemyHit} from './game-logic.js';
import {rendererLabel} from './renderer-policy.js';
// Pink Wars: actual RECO1, Brute V3 and Rempart combat models.
 // Interactive calibration page; never imported by the public game.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {graphicsProfile,renderPixelRatio,createCompatibleRenderer} from './renderer-policy.js';
import {createEnemyFactory} from './enemies.js';
import {createEnemyDestructionFX,robotFailureCategory} from './enemy-destruction-fx.js';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';

const $=id=>document.getElementById(id);
const canvas=$('view'),status=$('stats'),select=$('robot'),health=$('health'),slider=$('damage');
let renderer,engine,fx,grenades,robot=null,entity=null,dead=false,last=0,time=0,yaw=Math.PI+.23,pitch=.12,drag=null,labAudioCtx=null,labMuted=false;
function unlockLabAudio(){
 if(labMuted)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  labAudioCtx ||=new Context();
  void shutdownAudio.preload(labAudioCtx);
  labAudioCtx.resume?.().catch?.(()=>{});
 }catch(error){console.warn('Audio indisponible sur cet appareil',error);}
}
const shutdownAudio=createRobotShutdownAudio({getContext:()=>!labMuted&&labAudioCtx?.state!=='closed'?labAudioCtx:null,getListener:()=>camera.position,getYaw:()=>yaw});
function setLabMute(muted){
 labMuted=!!muted;if(labMuted)shutdownAudio.stop();
 setLaserAudioEnabled(labAudioCtx,!labMuted);
 $('sound').textContent=labMuted?'SON DÉSACTIVÉ':'SON ACTIVÉ';
 $('sound').setAttribute('aria-pressed',String(!labMuted));
}
$('sound').onclick=()=>{setLabMute(!labMuted);if(!labMuted)unlockLabAudio();};
const scene=new T.Scene();scene.background=new T.Color(0x141b2a);scene.fog=new T.FogExp2(0x1d2635,.025);
const camera=new T.PerspectiveCamera(53,1,.08,110);
const mk=(color,metalness=.45,roughness=.63)=>new T.MeshStandardMaterial({color,metalness,roughness});
const mats={monster:mk(0x394655),cyan:new T.MeshBasicMaterial({color:0x60d7fa,toneMapped:false}),pale:mk(0xc2d1e0),rose:new T.MeshBasicMaterial({color:0xfa83bf,toneMapped:false}),violet:new T.MeshBasicMaterial({color:0x9e85f4,toneMapped:false})};
const light=new T.HemisphereLight(0xc4d8f4,0x131424,2.0);scene.add(light);
const spot=new T.DirectionalLight(0xe6afae,2.9);spot.position.set(-4,9,5);scene.add(spot);
const rim=new T.PointLight(0xfc4ea8,20,12);rim.position.set(2,3,-3);scene.add(rim);
const softbox=new T.DirectionalLight(0xb9dbff,3.8);softbox.position.set(-4,5,-4);scene.add(softbox);
const edge=new T.DirectionalLight(0x87c9ff,5.6);edge.position.set(1,1,2);scene.add(edge);
const floor=new T.Mesh(new T.CylinderGeometry(3,3,.25,44),mk(0x3e414f,.66,.45));floor.position.y=-.21;scene.add(floor);
const ringMat=new T.MeshBasicMaterial({color:0xff7cb5,toneMapped:false});
const ring=new T.Mesh(new T.TorusGeometry(2.62,.025,8,64),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=-.074;scene.add(ring);
const grid=new T.GridHelper(22,22,0x516078,0x343f50);grid.position.y=-.085;scene.add(grid);
const isCharge=()=>['launcher','charge'].includes(select.value);
let contacts=null;
const emptyRange={bullets:[]};
const burns=createThermalMarks(T),zone=$('zone');
function testLaser(weapon,color) {
 if(!entity||dead||!contacts)return;
 unlockLabAudio();
 // Shoot at the actual hit volumes, leaving the damage slider in charge of health.
 const selected=entity.form==='probe'?'torso':zone.value;
 const target=robotTargetSpheres(entity).find(s=>s.zone===selected);
 const end=new T.Vector3().copy(target);
 const start=camera.localToWorld(new T.Vector3(.65,-.41,-.36));
 const hit=traceEnemyHit(start,end,entity);
 if(!hit)return;
 const v=end.clone().sub(start).normalize();
 const surface=armorSurface(T,robot,start,v,start.distanceTo(end));
 const at=surface?.point??start.clone().lerp(end,hit.t);
 const radius=entity.form==='brute'?.255:entity.form==='bulwark'?.19:.142;
 burns.mark(surface,v,radius*(weapon==='lance'?1.18:1));
 entity.hitZone=hit.zone;
 entity.hitImpulse=armorImpulse(entity,at,start,weapon,hit.zone,time);
 const bullet={weapon,vx:v.x,vy:v.y,vz:v.z};
 contacts.event({type:'impact',x:at.x,y:at.y,z:at.z,trailStart:start,enemy:true,surface:'robot',weapon,color,
   ...projectileContact(bullet,entity,hit.zone)});
 if(!labMuted&&labAudioCtx){
   void loadCombatSamples(labAudioCtx);void loadRealLaserSample(labAudioCtx);
   playLaserShot(labAudioCtx,weapon);
   playLaserImpact(labAudioCtx,{surface:'robot',distance:start.distanceTo(at)});
 }
}
$('laser-pink').onclick=()=>testLaser('r9',0xff70b9);
$('laser-blue').onclick=()=>testLaser('lance',0x66baff);
function pointCamera(){const target=select.value==='brute'?1.30:1.08;
 const distance=isCharge()?9:select.value==='brute'?4.15:3.15;
 camera.position.set(distance*Math.sin(yaw)*Math.cos(pitch),target+2.2*Math.sin(pitch)+(isCharge()?1.7:.28),distance*Math.cos(yaw)*Math.cos(pitch));
 camera.lookAt(0,target,0);
}
function makeRobot(){
 burns.reset();zone.disabled=isCharge()||select.value==='probe';
 if(robot){scene.remove(robot);robot=null;}
 fx?.reset();contacts?.reset();shutdownAudio.stop();
 $('laser-pink').disabled=$('laser-blue').disabled=isCharge();
 grenades?.dispose();grenades=null;
 entity=null;dead=false;time=0;
 slider.disabled=isCharge();
 $('destroy').textContent=isCharge()?'DÉCLENCHER':'DÉSACTIVER';
 if(isCharge()){
  health.textContent=(select.value==='charge'?CHARGE_RADIUS:GROZA_GRENADE.radius)+' m';
  grenades=createArmorFeedback({T,scene,camera,low:navigator.maxTouchPoints>1,
   audio:()=>labMuted?null:labAudioCtx,listener:()=>camera.position});
  return;
 }
 const form=select.value,quality=/iPhone|OculusBrowser|Quest|Android/i.test(navigator.userAgent)?'low':'high';
 robot=engine.create(false,true,form);
 robot.position.set(0,0,0);robot.rotation.y=Math.PI*.06;
 scene.add(robot);
 entity={id:17,form,x:0,z:0,elevation:0,yaw:robot.rotation.y,hp:100,maxHp:100,elite:false,
  aimPitch:0,aimYaw:0,awareness:'engaged',combatPose:'attack',motionX:0,motionZ:0,limpUntil:0};
 dead=false;time=0;applyDamage();
}
function applyDamage(){if(!entity||dead)return;entity.hp=100-Number(slider.value);health.textContent=entity.hp+' PV';}
select.onchange=makeRobot;slider.oninput=applyDamage;
$('restart').onclick=()=>{unlockLabAudio();slider.value='0';makeRobot()};
$('destroy').onclick=()=>{
 unlockLabAudio();
 if(grenades){
  const launcher=select.value==='launcher';
  grenades.handle({type:'charge-blast',kind:launcher?'launcher':'charge',x:0,y:.06,z:0,radius:launcher?GROZA_GRENADE.radius:CHARGE_RADIUS});
  return;
 }
 if(!robot||!entity||dead)return;
 $('laser-pink').disabled=$('laser-blue').disabled=true;
 burns.reset();zone.disabled=true;
 dead=true;health.textContent='0 PV';
 fx.kill(robot,{id:entity.id,form:entity.form,x:0,z:0,groundY:0});
 entity=null;robot=null; // destruction FX owns rig until its final explosion.
};
function resize(){
 if(!renderer)return;
 const width=innerWidth,height=innerHeight,profile=graphicsProfile({userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,platform:navigator.platform},'balanced');
 renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio||1,width,height));
 renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
}
canvas.addEventListener('pointerdown',e=>{unlockLabAudio();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;
 yaw+=Math.max(-.12,Math.min(.12,(e.clientX-drag.x)*.006));pitch=Math.max(-.4,Math.min(.5,pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,()=>drag=null);
addEventListener('resize',resize);
slider.addEventListener('pointerdown',unlockLabAudio);
function frame(now){
 const dt=Math.min(.05,(now-(last||now))*.001);last=now;
 pointCamera();
 stepLab(dt);
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
function stepLab(dt){
 time+=dt;
 if(entity&&robot){
  robot.userData.animate?.(time,0,false,entity,time);
  siegeKick(robot.userData.bruteModel,entity.hitImpulse,entity.hitZone,time);
  robot.updateMatrixWorld(true);
  burns.update(dt);
  fx.mark(entity,robot,dt);
 }
 fx.update(dt);grenades?.update(null,dt);contacts?.update(emptyRange,dt,camera);
 if(Math.floor(time*4)!==Math.floor((time-dt)*4)){
  const stats=fx.stats();
  if(grenades)status.textContent=rendererLabel(renderer)+' · '+health.textContent;
  else status.textContent=(rendererLabel(renderer).toUpperCase())+' · '+(robotFailureCategory(entity?.form||select.value))+
   '\nPV '+(entity?.hp??0)+' / 100\nÉTINCELLES '+stats.electricArcs+
   '\nPARTICULES '+stats.damagedParticles+'\nCHUTES '+stats.falling+
   '\nEXPLOSIONS '+stats.explosions;
 }
}
async function start(){
 const env={userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,platform:navigator.platform,gpu:navigator.gpu};
 const profile=graphicsProfile(env,'balanced');
 const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 renderer=prepared.renderer;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 contacts=createCampaignCombatEffects(T,scene,'ghju',{low:profile.phone||profile.headset});
 engine=createEnemyFactory(mats,{detail:profile.phone||profile.headset?'low':'high'});
 fx=createEnemyDestructionFX(T,scene,{camera,low:profile.phone||profile.headset,maxDeaths:3,maxParticles:profile.phone||profile.headset?75:140,onSound:(kind,source)=>shutdownAudio.play(kind,source)});
 makeRobot();resize();requestAnimationFrame(frame);
}
start().catch(error=>{console.error(error);status.textContent='Échec du laboratoire : '+String(error.message||error)});
