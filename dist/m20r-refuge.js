import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createCompatibleRenderer,graphicsProfile,rendererBackend,renderPixelRatio} from './renderer-policy.js';
import {REFUGE,createRefuge,moveRefuge} from './m20r-refuge-plan.js';
import {buildRefuge} from './m20r-refuge-art.js';

const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const save='pink-wars-m20r-refuge-v1';
const read=()=>{try{return Number(localStorage.getItem(save))||0;}catch{return 0;}};
const statuses=['Rejoindre le bureau AEGIS.','Actionner le panneau du sas.','Franchir le sas puis consigner l’arrivée.','Dernier refuge sécurisé. La galerie reste à reconstruire.'];
async function boot(){
 const p=graphicsProfile({userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,platform:navigator.platform},q.get('quality')||'performance',q.get('renderer')==='webgl');
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:p});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.065,160);
 const art=buildRefuge(T,scene,{low:p.phone||p.artQuality==='low'}),keys=new Set();
 const resume=read(),start=resume===3?{x:REFUGE.finish.x,z:REFUGE.finish.z,yaw:0}:resume===2?{x:REFUGE.door.x,z:-14.15,yaw:0}:resume===1?{x:-7.9,z:4.7,yaw:0}:REFUGE.start;
 const player={...start},clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 let state=createRefuge(resume),yaw=start.yaw,pitch=.06,review=false,frames=0,last=0,busy=false,drag=null;
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(p,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 $('pad').hidden=!p.phone;
 const show=()=>{camera.position.set(player.x,1.67,player.z);camera.rotation.set(pitch,yaw,0,'YXZ');};
 const live=()=>{review=false;show();$('review').textContent='Vue en plongée';};
 const cameraPose=(eye,look)=>{review=true;camera.position.fromArray(eye);camera.lookAt(new T.Vector3(...look));$('review').textContent='Retour au joueur';};
 function interact(){
  if(review||!state.interact(player))return false;
  try{localStorage.setItem(save,String(state.stage>=2&&state.progress<.54?1:state.stage));}catch{}
  return true;
 }
 function sync(){
  const text=statuses[state.stage];if($('status').value!==text)$('status').value=text;
  $('use').hidden=review||!state.near(player);
  $('use').textContent='F · '+['Consulter le poste','Déverrouiller le sas','Consigner le passage',''][state.stage];
 }
 function pointerStart(e){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);}
 canvas.addEventListener('pointerdown',pointerStart);
 canvas.addEventListener('pointermove',e=>{
  if(review||!drag||e.pointerId!==drag.id)return;
  yaw-=(e.clientX-drag.x)*.004;pitch=clamp(pitch-(e.clientY-drag.y)*.0032,-1.34,1.34);
  drag.x=e.clientX;drag.y=e.clientY;
 });
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
 window.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='KeyF'&&!e.repeat)interact();if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clean');if(e.code.startsWith('Arrow'))e.preventDefault();});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
 for(const e of $('pad').querySelectorAll('button')){
  e.onpointerdown=x=>{keys.add(e.dataset.key);e.setPointerCapture?.(x.pointerId);};
  e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>keys.delete(e.dataset.key);
 }
 $('use').onclick=interact;$('clean').onclick=()=>document.body.classList.toggle('clean');
 $('review').onclick=()=>review?live():cameraPose([10.5,10.8,13.3],[-3.4,.4,-6.5]);
 $('restart').onclick=()=>{state=createRefuge();try{localStorage.removeItem(save);}catch{}Object.assign(player,REFUGE.start);yaw=REFUGE.start.yaw;pitch=.06;live();};
 await art.ready;show();sync();
 const is=(...a)=>Number(a.some(k=>keys.has(k)));
 async function tick(now){
  requestAnimationFrame(tick);if(busy)return;busy=true;
  const dt=clamp((now-(last||now-16))/1000,.003,.075);last=now;
  try{
   if(!review){
    yaw+=(is('ArrowLeft')-is('ArrowRight'))*dt*1.72;
    const fw=is('KeyW','KeyZ','ArrowUp')-is('KeyS','ArrowDown'),side=is('KeyD')-is('KeyA','KeyQ'),d=dt*(keys.has('ShiftLeft')?6.0:3.85)/Math.max(1,Math.hypot(fw,side));
    moveRefuge(player,(-Math.sin(yaw)*fw+Math.cos(yaw)*side)*d,(-Math.cos(yaw)*fw-Math.sin(yaw)*side)*d,state.open);
    const started=state.open;state.tick(dt);if(!started&&state.open)try{localStorage.setItem(save,'2');}catch{}
    show();
   }
   art.update(state);sync();
   if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
   frames++;
  }catch(e){$('status').value='Rendu interrompu : '+e.message;console.error(e);}
  finally{busy=false;}
 }
 window.__M20_REBUILD=Object.freeze({
  snapshot:()=>({stage:state.stage,open:state.open,door:state.progress,backend:rendererBackend(renderer),frames,position:{...player},...art.stats()}),
  debug:q.has('debug')?{pose:cameraPose,walk:live,place(x,z,az){player.x=x;player.z=z;yaw=az;live();}}:null
 });
 requestAnimationFrame(tick);
}
boot().catch(e=>{console.error(e);$('status').value='Impossible de lancer : '+e.message;});
