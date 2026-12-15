import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createCompatibleRenderer,graphicsProfile,rendererBackend,renderPixelRatio} from './renderer-policy.js';
import {createVesperWorld} from './m00-vesper-world.js';

export function initPrologueRenderer(container){
 const canvas=document.createElement('canvas');canvas.className='pp-world';canvas.setAttribute('aria-hidden','true');
 container.appendChild(canvas);
 let renderer=null,world=null,liveCanvas=canvas,closed=false,failed=false,lost=false,visible=false,busy=false;
 let lastIndex=-1,lastTime=-4,w=0,h=0,claim=0,frozen=false,watch=0;
 const optOut=new URLSearchParams(location.search).get('prologue3d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const caps=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},
  'auto',new URLSearchParams(location.search).get('renderer')==='webgl');
 const compact=caps.phone||caps.economy||navigator.maxTouchPoints>1;
 caps.artQuality=compact?'low':'performance';caps.antialias=!compact&&caps.antialias;caps.maxPixels=Math.min(caps.maxPixels,compact?720000:1550000);
 // The illustration sequence is intentionally paced at a lower rate.
 // Judge sustained misses against that cadence, not the playable 3D target.
 caps.frameTargetMs=compact?62:46;
 caps.frameRecoveryMs=compact?55:38;
 const deinit=()=>{
  clearTimeout(watch);liveCanvas.remove();world?.dispose();world=null;
  try{renderer?.dispose();}catch{}renderer=null;
 };
 const fallback=()=>{
  if(failed||closed)return;
  failed=true;deinit();
 };
 const start=(async()=>{
  if(optOut==='0'){fallback();return;}
  try{
   const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:caps,timeout:4800});
   liveCanvas=prepared.canvas;renderer=prepared.renderer;
   if(closed||failed){deinit();return;}
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
   renderer.onDeviceLost=()=>{lost=true;fallback();};
   liveCanvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;fallback();},{once:true});
   world=createVesperWorld(T,{compact});
  }catch{fallback();}
 })();
 function draw(index,time,isPaused){
  if(closed||failed||document.hidden||!renderer||!world||busy)return;
  const now=performance.now(),width=container.clientWidth,height=container.clientHeight;
  if(!width||!height)return;
  const resized=width!==w||height!==h;
  if(lastIndex===index&&!resized&&(isPaused&&frozen||now-claim<(compact?45:31)))return;
  try{
  if(resized){w=width;h=height;renderer.setPixelRatio(renderPixelRatio(caps,devicePixelRatio,w,h));renderer.setSize(w,h,false);}
  const state=world.update(index,time,w/h,{reduced:reduced.matches});
  lastIndex=index;lastTime=time;claim=now;frozen=isPaused;
   const r=renderer.renderAsync?renderer.renderAsync(state.scene,state.camera):renderer.render(state.scene,state.camera);
   if(r?.then){
    busy=true;watch=setTimeout(fallback,5500);
    r.then(()=>{clearTimeout(watch);busy=false;if(!failed&&!closed){visible=true;liveCanvas.classList.add('pp-world-live');}}).catch(fallback);
   }else{visible=true;liveCanvas.classList.add('pp-world-live');}
  }catch{fallback();}
 }
 return{start,draw,stats:()=>({backend:visible&&!failed?rendererBackend(renderer):'illustrations',visible:visible&&!failed,failed,lost,index:lastIndex,time:lastTime,...world?.stats()}),
  dispose(){if(closed)return;closed=true;deinit();}};
}
