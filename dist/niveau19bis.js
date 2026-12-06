import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp} from './game-logic.js';
import {graphicsProfile,rendererBackend,renderPixelRatio,createCompatibleRenderer} from './renderer-policy.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {FRONT_ENTRY_Z,FRONT_PATH,FRONT_EXIT,isNearFrontExit} from './m19bis-front-plan.js';
import {createApproach} from './m19bis-approach.js';
import {START,END,COLLISIONS,createTraversal,height,isNearEnd} from './m19bis-layout.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const saveKey='pink-wars-m19bis-recon-v1';
async function boot(){
 const characterId=q.get('character')==='lylu'?'lylu':'ghju',quality=q.get('quality')||'auto';
 const p=graphicsProfile({userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,platform:navigator.platform},quality,q.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:p});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 const camera=new T.PerspectiveCamera(59,innerWidth/innerHeight,.065,850),scene=new T.Scene(),art=createApproach(T,scene,{low:p.phone||p.artQuality==='low'});
 const game=new ArenaGame(COLLISIONS.map(b=>({...b})),()=>.5,createTraversal(),characterId);
 const readSave=()=>{try{return JSON.parse(localStorage.getItem(saveKey));}catch{return null;}};
 const keys=new Set(),pad=createPinkWarsInput();
 let yaw=START.yaw,pitch=.17,jumpPressed=false,crouch=false,paused=false,ready=false,cleared=false,recon=false,busy=false,lastTime=0,t=0,mode='walk',frames=0;
 let thumb=null;
 const vec=new T.Vector3(),target=new T.Vector3();
 function begin(resume=false){
  game.state='playing';game.mode='campaign';game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;game.enemies=[];
  const saved=resume?readSave():null;recon=saved?.recon===true;cleared=saved?.front===true&&recon;
  const [x,z]=recon?FRONT_PATH[0]:[START.x,START.z];
  game.player.x=x;game.player.z=z;game.player.elevation=height(x,z);
  game.player.grounded=true;game.player.verticalSpeed=0;game.player.airJumps=0;
  game.playerVelocity.x=game.playerVelocity.z=0;game.planarVelocity.x=game.planarVelocity.z=0;
  game.player.doubleJumpEnabled=false;game.player.jetpackEnabled=false;yaw=START.yaw;pitch=.17;mode='walk';paused=false;
 }
 begin(true);
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(p,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 function interact(){
  if(paused||mode!=='walk')return false;
  if(!recon&&isNearEnd(game.player))recon=true;
  else if(recon&&!cleared&&isNearFrontExit(game.player))cleared=true;
  else return false;
  try{localStorage.setItem(saveKey,JSON.stringify({zone:2,recon:true,front:cleared}));}catch{}
  return true;
 }
 function cameraMode(){document.body.classList.toggle('clean');}
 const touch=createPinkWarsTouch(canvas,{onJump:()=>jumpPressed=true,onInteract:interact,onCrouch:()=>crouch=true,onView:cameraMode,onPause:()=>paused=!paused});
 for(const node of touch.root?.querySelectorAll('[data-m02]')||[])if(['aim','fire','next','reload'].includes(node.dataset.m02))node.hidden=true;
 window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys.add(e.code);if(e.repeat)return;
  if(e.code==='KeyF')interact();if(e.code==='KeyC')crouch=true;
  if(e.code==='KeyV')cameraMode();if(e.code==='Escape'){paused=!paused;keys.clear();touch.reset();}
  if(e.code==='Space'||e.code==='KeyJ')jumpPressed=true;
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();touch.reset();});
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')return;thumb=e.pointerId;canvas.setPointerCapture?.(thumb);
 });
 canvas.addEventListener('pointermove',e=>{
  if(thumb!==e.pointerId)return;yaw-=e.movementX*.003;pitch=clamp(pitch-e.movementY*.003,-1.34,1.34);
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,()=>thumb=null);
 $('restart').onclick=()=>begin(true);$('clean').onclick=cameraMode;$('use').onclick=interact;
 function updateCamera(){
  if(mode!=='walk')return;
  const pp=game.player;camera.position.set(pp.x,pp.elevation+(pp.crouched?.98:1.67),pp.z);camera.rotation.set(pitch,yaw,0,'YXZ');
 }
 updateCamera();await art.ready;
 const draw=()=>renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
 await draw();$('load').hidden=true;ready=true;
 function tick(now){
  requestAnimationFrame(tick);if(busy)return;
  const dt=Math.max(.001,Math.min(.045,(now-(lastTime||now-16))/1000));lastTime=now;busy=true;
  if(!paused&&mode==='walk'){
   const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),st=touch.state,orbit=touch.step(dt);
   yaw-=c.lookX*dt+st.lookDX*.0034+orbit*dt;pitch=clamp(pitch-c.lookY*dt-st.lookDY*.0032,-1.34,1.34);st.lookDX=st.lookDY=0;
   const player=game.player,px=player.x,pz=player.z;
   game.step(dt,{x:clamp(c.moveX+st.x,-1,1),z:clamp(c.moveZ+st.z,-1,1),yaw,moveYaw:yaw,sprint:c.sprint||st.sprint,jump:c.jump||st.jump||jumpPressed,jumpPressed:jumpPressed||c.jumpPressed,crouchToggle:crouch||c.crouchToggle});
   const minZ=recon?-149:FRONT_ENTRY_Z+2;
   if(player.x<-38||player.x>38||player.z<minZ||player.z>27){
    player.x=clamp(px,-38,38);player.z=clamp(pz,minZ,27);player.elevation=height(player.x,player.z);
   }
   if(c.interact)interact();if(c.pause)paused=true;
   jumpPressed=crouch=false;updateCamera();
  }
  if(!paused)t+=dt;art.update(t);
  const showFront=recon&&game.player.z<-93;
  $('zone-title').textContent=showFront?'02 · Première ligne de défense':'01 · Découverte de la citadelle';
  const close=recon?!cleared&&isNearFrontExit(game.player):isNearEnd(game.player);
  $('use').hidden=!close||paused||mode!=='walk';
  $('use').textContent=recon?'F · Consigner la percée':'F · Consigner la reconnaissance';
  const notice=paused?'En pause':cleared?'Percée consignée · checkpoint ferroviaire en construction.':recon?'Franchir la ligne de défense et atteindre la console du poste.':'Rejoindre le poste de reconnaissance.';
  if($('state').value!==notice)$('state').value=notice;
  Promise.resolve().then(draw).then(()=>frames++).catch(e=>{console.error(e);$('load').hidden=false;$('load').textContent=e.message;}).finally(()=>busy=false);
 }
 window.__M19BIS=Object.freeze({
  snapshot:()=>({ready,cleared,recon,chapter:'m19bis',zone:recon&&game.player.z<-93?2:1,backend:rendererBackend(renderer),frames,position:{...game.player},architecture:art.stats()}),
  debug:q.has('debug')?{pose(eye,look){mode='drone';camera.position.copy(vec.fromArray(eye));camera.lookAt(target.fromArray(look));},walk(){mode='walk';updateCamera();},jumpTo(x,z){Object.assign(game.player,{x,z,elevation:height(x,z),grounded:true,verticalSpeed:0});updateCamera();},interact,begin}:null
 });
 requestAnimationFrame(tick);
}
boot().catch(error=>{console.error(error);$('load').textContent='19 bis indisponible : '+error.message;});
