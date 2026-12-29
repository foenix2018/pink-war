import {menuPadRegister} from './menu-pad-navigation.js';
// Independent replay of the actual Level 20 film; never creates a mission or changes campaign progress.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
// Les décors du film sont éclairés dans Blender et dessinés par WebGL, comme les niveaux 1, 2, 18 et la planque.
import {m20CanvasProfile,m20CompactProfile} from './m20-render-budget.js';
import {readNanoProfile} from './nano-forge.js';
import {setScreenMusic} from './menu-music.js';

const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
const character=q.get('character')==='lylu'?'lylu':'ghju';
const settings=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')}catch{return {}}})();
const quality=q.get('quality')||settings.quality||'auto';
const compatible=q.get('renderer')==='webgl';
const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:'webgl'},quality,true);
const back=new URLSearchParams(q.get('source')==='refuge-map'?{character:character}:{screen:'chapters',epilogue:'return'});
if(compatible)back.set('renderer','webgl');
$('skip').href=(q.get('source')==='refuge-map'?'./planque.html?':'./index.html?')+back;
let renderer,canvas=$('epilogue-canvas'),film,audioCtx,starting=false,playing=false,disposed=false,raf=0,last=0;
function resize(){
 if(!renderer)return;
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 renderer.setPixelRatio(renderPixelRatio(m20CanvasProfile(profile,quality),devicePixelRatio,w,h));
 renderer.setSize(w,h,false);
}
function stopMusic(){setScreenMusic('paused',20,settings.music!==false,{finale:true,mode:'epilogue'});}
function end(error=null){
 cancelAnimationFrame(raf);playing=false;starting=false;last=0;stopMusic();
 try{film?.close()}catch{}film=null;
 $('panel').hidden=false;$('play').disabled=false;$('play').textContent=error?'Réessayer':'Revoir la cinématique';
 $('status').textContent=error?'Impossible de lancer la cinématique : '+(error.message||String(error)):'Fin de la cinématique';
}
menuPadRegister($('m20-film'),{back:()=>end(),options:()=>end(),candidates:()=>[]});
function enableAudio(){
 if(settings.sound===false&&settings.music===false)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audioCtx=window.__PINKWAR_BOOT_AUDIO||=new Audio();void audioCtx.resume().catch(()=>{});}}catch{}
}
async function start(){
 if(starting||playing||disposed)return;starting=true;$('play').disabled=true;$('status').textContent='Préparation de la cinématique…';
 enableAudio();stopMusic();
 try{
  if(!renderer){
   const made=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:{...profile,antialias:profile.antialias&&!m20CompactProfile(profile,quality)}});
   if(disposed){made.renderer.dispose?.();return;}
   renderer=made.renderer;canvas=made.canvas;
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=false;resize();
  }
  const {createM20Film}=await import('./m20-film-controller.js?v=gold-v3-silent');
  if(disposed)return;
  film=createM20Film(T,{compact:m20CompactProfile(profile,quality)||navigator.maxTouchPoints>1,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,gear:{ghju:readNanoProfile('ghju').equippedSuit,lylu:readNanoProfile('lylu').equippedSuit},getContext:()=>settings.sound===false?null:audioCtx,renderer,element:$('m20-film')});
  $('panel').hidden=true;await film.ready;
  if(disposed)return;starting=false;playing=true;last=0;raf=requestAnimationFrame(frame);
 }catch(error){console.warn('Pink Wars / Épilogue',error);end(error);}
}
async function frame(now){
 if(!playing||disposed||!film)return;
 const dt=last?Math.max(0,Math.min(.10,(now-last)/1000)):0;last=now;
 try{
  const f=film.tick(dt,Math.max(1,innerWidth)/Math.max(1,innerHeight));
  setScreenMusic(f.music?'gameplay':'paused',20,settings.music!==false,{finale:true,mode:'epilogue'});
  if(f.ended){end();return;}
  if(renderer.renderAsync)await renderer.renderAsync(f.scene,f.camera);else renderer.render(f.scene,f.camera);
  if(playing&&!disposed)raf=requestAnimationFrame(frame);
 }catch(error){console.warn('Pink Wars / Épilogue',error);end(error);}
}
$('play').addEventListener('click',start);
window.addEventListener('resize',resize,{passive:true});
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)stopMusic()});
window.addEventListener('pagehide',event=>{
 if(event.persisted){last=0;stopMusic();return;}
 disposed=true;cancelAnimationFrame(raf);playing=false;stopMusic();film?.close();renderer?.dispose?.();
});
window.__PW_EPILOGUE={film:()=>film,snapshot:()=>({starting,playing,character,film:film?.stats?.()||null,backend:renderer?.isWebGLRenderer?'webgl':renderer?.backend?.isWebGPUBackend?'webgpu':null})};
