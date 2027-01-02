import {installPWColorGrade} from './pw-color-grade.js';
import {createTouchOrbit, TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-edge-v56';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {installRenderBudget} from './render-budget.js?v=fluidite-tous-1';
import {installShadowReach} from './shadow-reach.js';
import {createShadowControl,watchShadowMode,shadowsEnabled,shadowAppearance} from './shadow-options.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {buildM18Bis} from './m18bis-art.js';
import {CORE_VIEW,CORE_MATCH_VIEW,CORE_ENTRY_VIEW,ANCHORS_VIEW,ANCHORS_ENTRY_VIEW,arrivalGroundAt,ANALYSE_VIEW,ARCHIVES_VIEW,ARRIVAL,BUNKER_VIEW,CHAMBRE_VIEW,JANUS_VIEW,SEPARATION_VIEW,SEPARATION_RESERVE_VIEW,SEPARATION_ENTRY_VIEW,SHAFT_VIEW,SHAFT_ENTRY_VIEW,moveArrival} from './m18bis-layout.js';
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search),compact=q.get('quality')==='compact';
const profile={...graphicsProfile(navigator,compact?'performance':'high'),preserveFrameEffects:true};
const canvas=$('world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.065,124);
const inputs=new Set(),eye=new T.Vector3(),look=new T.Vector3(),euler=new T.Euler(0,0,0,'YXZ');
const orbit=createTouchOrbit({swipe:true});
let rotor=null,touchRotor=false,high=false,renderer;
try{
 if(q.get('renderer')==='webgpu'){
  renderer=new T.WebGPURenderer({canvas,antialias:profile.antialias});await renderer.init();
 }else renderer=new WebGLRenderer({canvas,antialias:profile.antialias,preserveDrawingBuffer:q.has('clean')});
 if(renderer.debug)renderer.debug.checkShaderErrors=false;
 installShadowReach(renderer);
 installPWColorGrade(renderer,{three:T});
 installRenderBudget(renderer,q.has('still')?{...profile,adaptive:false}:profile);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
 renderer.shadowMap.enabled=!compact&&shadowsEnabled();renderer.shadowMap.type=T.PCFShadowMap;
 const size=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,Math.min(devicePixelRatio,1.55),innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);};
 function restart(aerial=false,zone='helix'){
  high=aerial;const a=zone==='seuil-coeur'?CORE_ENTRY_VIEW:zone==='rampe-coeur'?{x:9.62,y:1.70,z:-218.4,look:[9.62,2.7,-224.05],fov:64}:zone==='coeur-compare'?CORE_MATCH_VIEW:zone==='coeur'?CORE_VIEW:zone==='seuil-ancrages'?ANCHORS_ENTRY_VIEW:zone==='escalier-ancrages'?{x:2.08,y:1.70,z:-177.93,look:[2.08,1.70,-181.60],fov:64}:zone==='ancrages'?ANCHORS_VIEW:zone==='seuil-puits'?SHAFT_ENTRY_VIEW:zone==='puits'?SHAFT_VIEW:zone==='reserve-separation'?SEPARATION_RESERVE_VIEW:zone==='seuil-separation'?SEPARATION_ENTRY_VIEW:zone==='separation'?SEPARATION_VIEW:zone==='analyse'?ANALYSE_VIEW:zone==='chambre'?CHAMBRE_VIEW:zone==='bunker'?BUNKER_VIEW:zone==='archives'?ARCHIVES_VIEW:zone==='janus'?JANUS_VIEW:ARRIVAL;
  camera.fov=aerial?58:(a.fov??58);camera.updateProjectionMatrix();
  camera.position.set(aerial?25:a.x,aerial?19:a.y,aerial?6:a.z);
  camera.lookAt(...(aerial?[1,0,-18]:a.look));
  euler.setFromQuaternion(camera.quaternion);eye.copy(camera.position);
 }
 restart(false,q.get('zone'));size();window.addEventListener('resize',size);
 const result=await buildM18Bis(T,scene,{compact});
 $('hide').parentElement.append(createShadowControl());
 watchShadowMode(()=>{
  result.sun.castShadow=renderer.shadowMap.enabled=!compact&&shadowsEnabled();
  const {intensity,radius}=shadowAppearance();result.sun.shadow.intensity=intensity;result.sun.shadow.radius=radius;
  if(result.sun.castShadow)renderer.shadowMap.needsUpdate=true;
 });
 $('load').hidden=true;
 $('restart').onclick=()=>restart();$('workshop').onclick=()=>restart(false,'janus');$('archives').onclick=()=>restart(false,'archives');$('bunker').onclick=()=>restart(false,'bunker');$('chambre').onclick=()=>restart(false,'chambre');$('high').onclick=()=>restart(!high);$('separation').onclick=()=>restart(false,'separation');$('puits').onclick=()=>restart(false,'puits');$('ancrages').onclick=()=>restart(false,'ancrages');$('coeur').onclick=()=>restart(false,'coeur');
 $('hide').onclick=()=>document.body.classList.toggle('clean');
 document.body.classList.toggle('clean',q.has('clean'));
 window.addEventListener('keydown',e=>{inputs.add(e.code);if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clean');if(e.code==='Escape')inputs.clear();});
 window.addEventListener('keyup',e=>inputs.delete(e.code));window.addEventListener('blur',()=>inputs.clear());
 canvas.addEventListener('pointerdown',e=>{
  if(rotor!==null||(e.pointerType!=='mouse'&&e.clientX<innerWidth*.5))return;
  rotor=e.pointerId;touchRotor=e.pointerType!=='mouse';
  if(touchRotor)orbit.start(rotor,e.clientX,e.clientY,innerWidth);
  canvas.setPointerCapture(rotor);
 });
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==rotor)return;
  const d=touchRotor?orbit.move(rotor,e.clientX,e.clientY):null;
  euler.y-=d?d.fineX*TOUCH_LOOK_YAW:e.movementX*.006;euler.x=Math.max(-1.38,Math.min(1.38,euler.x-(d?d.deltaY*TOUCH_LOOK_PITCH:e.movementY*.006)));camera.quaternion.setFromEuler(euler);
 });
 for(const s of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(s,e=>{if(e.pointerId===rotor){orbit.end(rotor);rotor=null;}});
 const clearLook=()=>{orbit.reset();rotor=null;};
 for(const event of ['blur','pagehide','orientationchange'])window.addEventListener(event,clearLook);
 for(const event of ['touchend','touchcancel'])document.addEventListener(event,e=>{if(touchRotor&&e.touches?.length===0)clearLook();},{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearLook();});
 for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);inputs.add(b.dataset.key);};
  for(const s of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(s,()=>inputs.delete(b.dataset.key));
 }
 let time=performance.now();
 function frame(t){
  const dt=Math.min(.05,(t-time)/1000);time=t;
  const turn=orbit.step(dt)*TOUCH_LOOK_HOLD;
  if(turn){euler.y-=turn;camera.quaternion.setFromEuler(euler);}
  const x=+(['KeyD','ArrowRight'].some(k=>inputs.has(k)))-+(['KeyA','KeyQ','ArrowLeft'].some(k=>inputs.has(k)));
  const z=+(['KeyW','KeyZ','ArrowUp'].some(k=>inputs.has(k)))-+(['KeyS','ArrowDown'].some(k=>inputs.has(k)));
  if((x||z)&&!high){
   look.set(x,0,-z).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,euler.y).multiplyScalar(dt*(inputs.has('ShiftLeft')?6.7:4.2));
   const p=moveArrival(eye,look.x,look.z);eye.x=p.x;eye.z=p.z;
  }
  if(!high){eye.y+=(1.70+arrivalGroundAt(eye.x,eye.z)-eye.y)*Math.min(1,dt*15);camera.position.copy(eye);}
  result.followSky(camera.position,camera);
  renderer.render(scene,camera);
 }
 if(q.has('still'))frame(performance.now());else renderer.setAnimationLoop(frame);
 window.__M18BIS_QA__={stats:result.stats,position:()=>camera.position.toArray(),overview:()=>restart(true),restart:()=>restart(),freeze:()=>renderer.setAnimationLoop(null),resume:()=>{renderer.frameBudget?.resetTiming();time=performance.now();renderer.setAnimationLoop(frame);},render:()=>({...renderer.info.render})};
}catch(e){$('load').textContent='Le 18 bis ne démarre pas : '+e.message;console.error(e);}
