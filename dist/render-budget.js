import {shadowsEnabled,getShadowMode} from './shadow-options.js';
// Resolution follows sustained foreground frame cost, never a single loading hitch.
// CSS/HUD size, world geometry, movement speed and offscreen/XR renders stay intact.
export function createFrameBudget({enabled=true,minScale=.55,slowFrame=36,fastFrame=23,downshift=.85,boost=.05,stableWindows=4,utile=false}={}){
 let scale=1,average=0,p90=0,samples=0,total=0,fastWindows=0,warmup=2,degraded=false,window=[],baisses=0,reference=0,attente=0,pause=30;
 function resetWindow(){samples=0;total=0;fastWindows=0;window=[];}
 const snapshot=()=>({enabled,scale,average,p90,degraded});
 return {snapshot,reset(){resetWindow();warmup=2;},sample(ms){
  if(!enabled)return snapshot();
  if(!Number.isFinite(ms)||ms<=0||ms>5000){resetWindow();return snapshot();}
  if(warmup){warmup--;return snapshot();}
  ms=Math.min(ms,1000);samples++;total+=ms;window.push(ms);
  if(total<600||samples<6)return snapshot();
  // Trim one outlier at each end so shader compilation cannot trigger a downgrade.
  const sorted=window.sort((a,b)=>a-b).slice(1,-1);
  p90=sorted[Math.floor((sorted.length-1)*.9)];
  average=sorted.reduce((sum,value)=>sum+value,0)/sorted.length;window=[];samples=total=0;
  // « utile » : si l'image réduite n'a rien accéléré après huit relevés (5 s), l'écran est bridé (économie d'énergie à 30 images/s) ou le processeur limite. L'image pixellisée
  // ne sert alors à rien : pleine netteté, et nouvel essai bien plus tard.
  if(attente>0){attente--;return snapshot();}
  if(utile&&baisses>=8&&average>slowFrame&&average>reference*.93){scale=1;baisses=0;degraded=average>45;attente=pause;pause=Math.min(240,pause*2);return snapshot();}
  if(average>slowFrame||sorted.length>=10&&p90>slowFrame*1.35){if(!baisses++)reference=average;scale=Math.max(minScale,scale*downshift);fastWindows=0;degraded=scale<.85||average>45;}
  else if(average<fastFrame&&p90<fastFrame+3){
   if(++fastWindows>=stableWindows){scale=Math.min(1,scale+boost);fastWindows=0;baisses=0;if(scale===1)degraded=false;}
  }else fastWindows=0;
  return snapshot();
 }};
}

const frameSettings=p=>({enabled:!!p.adaptive,minScale:p.frameMinimumScale,
 slowFrame:p.frameTargetMs??(p.economy?30:36),fastFrame:p.frameRecoveryMs,stableWindows:p.frameRecoveryWindows,utile:!!p.phone&&!p.frameHoldWhenSlow,downshift:p.detailAdaptive?.91:.85,boost:p.detailAdaptive?.05:.07});
export function installRenderBudget(renderer,profile={},now=()=>performance.now()){
 if(renderer.frameBudget||!renderer.render||!renderer.setPixelRatio)return renderer.frameBudget;
 const render=renderer.render.bind(renderer),renderAsync=renderer.renderAsync?.bind(renderer);
 const setRatio=renderer.setPixelRatio.bind(renderer),setSize=renderer.setSize?.bind(renderer),dispose=renderer.dispose?.bind(renderer);
 let activeProfile=profile,budget=createFrameBudget(frameSettings(profile)),baseRatio=renderer.getPixelRatio?.()||1;
 let liveProfile=null,w=1,h=1,appliedRatio=baseRatio,pendingSize=null,insideRatio=false;
 const preferredRatio=()=>{
  if(!liveProfile||renderer.xr?.isPresenting)return baseRatio;
  const density=renderer.domElement?.ownerDocument?.defaultView?.devicePixelRatio||baseRatio;
  return Math.max(.1,Math.min(density,liveProfile.pixelRatioCap,Math.sqrt(liveProfile.maxPixels/Math.max(1,w*h))));
 };
 const drawRatio=()=>preferredRatio()*budget.snapshot().scale;
 let last=null,busy=false,disposed=false,savedShadows=null,savedGrade=null,pendingProfile=null,pendingRatio=false;
 const foreground=()=>!renderer.domElement?.ownerDocument?.hidden;
 const lowLive=()=>liveProfile?.quality==='low'||liveProfile?.quality==='performance';
 const economicalShadows=()=>lowLive()||activeProfile.economy&&!(renderer.pwLocalShadowBudget&&getShadowMode()==='realistic');
 function effects(degraded){
  if(degraded){
   if(renderer.shadowMap){savedShadows??=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;}
   if(renderer.fpsPresentation){savedGrade??=renderer.fpsPresentation.stats().enabled;renderer.fpsPresentation.setEnabled(false);}
  }else{
   if(savedShadows!==null&&renderer.shadowMap){renderer.shadowMap.enabled=savedShadows&&shadowsEnabled();savedShadows=null;}
   if(savedGrade!==null&&renderer.fpsPresentation){renderer.fpsPresentation.setEnabled(savedGrade);savedGrade=null;}
  }
 }
 // The original setPixelRatio also resizes Three's canvas/targets. Coalesce
 // requests so a fixed ratio or a resize during an async render does no extra work.
 function applyRatio(){
  const value=drawRatio();if(Math.abs(appliedRatio-value)<=1e-5)return;
  insideRatio=true;try{setRatio(value);appliedRatio=value;}finally{insideRatio=false;}
 }
 renderer.setPixelRatio=value=>{
  if(renderer.xr?.isPresenting)return setRatio(value);
  // RendererUtils restores the already-scaled ratio inside a post-process.
  // Never treat that restoration as a new requested base DPR.
  if(busy&&Math.abs(appliedRatio-value)<=1e-5)return;
  baseRatio=value;if(busy){pendingRatio=true;return;}applyRatio();
 };
 function applySize(width,height,updateStyle){
  const changed=width!==w||height!==h;w=width;h=height;
  if(!changed&&updateStyle===false)return;
  // Three may internally call setSize on setPixelRatio; keep the outer resize
  // authoritative, including its CSS sizing flag.
  if(liveProfile&&changed)applyRatio();
  return setSize(width,height,updateStyle);
 }
 if(setSize)renderer.setSize=(width,height,updateStyle)=>{
  if(insideRatio||renderer.xr?.isPresenting)return setSize(width,height,updateStyle);
  if(busy){pendingSize=[width,height,updateStyle];return;}
  return applySize(width,height,updateStyle);
 };
 const clearTiming=()=>{last=null;budget.reset();};
 const doc=renderer.domElement?.ownerDocument;
 doc?.addEventListener?.('visibilitychange',clearTiming);
 function configure(next){effects(false);activeProfile=liveProfile||next;next=activeProfile;budget=createFrameBudget(frameSettings(next));last=null;applyRatio();}
 const main=(scene,camera)=>!busy&&!disposed&&scene?.isScene&&(camera?.isPerspectiveCamera||activeProfile.orthographicBudget&&camera?.isOrthographicCamera)
  &&!renderer.xr?.isPresenting&&!renderer.getRenderTarget?.()&&!renderer.getScissorTest?.();
 function draw(original,scene,camera,args){
  if(!main(scene,camera))return original(scene,camera,...args);
  if(pendingProfile){configure(pendingProfile);pendingProfile=null;}
  if(pendingSize){const args=pendingSize;pendingSize=null;applySize(...args);}
  if(pendingRatio){applyRatio();pendingRatio=false;}
  const time=now();
  if(foreground()){
   const previous=budget.snapshot();
   // Several screens/compositors can issue draws in the same display frame.
   // Do not feed them back as unrealistically high FPS. A resume is not a spike.
   if(last===null)last=time;
   else if(time-last>=6){const span=time-last;last=time;
    if(span>5000)budget.reset();
    else if(budget.sample(span).scale!==previous.scale)applyRatio();
   }effects(!activeProfile.preserveFrameEffects&&(budget.snapshot().degraded||economicalShadows()));
  }else{last=null;budget.reset();}
  busy=true;
  try{
   const result=original(scene,camera,...args);
   if(result?.then)return Promise.resolve(result).finally(()=>{busy=false;});
   busy=false;return result;
  }catch(error){busy=false;throw error;}
 }
 renderer.render=(scene,camera,...args)=>draw(render,scene,camera,args);
 if(renderAsync)renderer.renderAsync=(scene,camera,...args)=>draw(renderAsync,scene,camera,args);
 const api={quality:()=>liveProfile?.quality??activeProfile.quality,stats:()=>({...budget.snapshot(),baseRatio:preferredRatio(),pixelRatio:drawRatio(),quality:liveProfile?.quality??activeProfile.quality,liveQuality:liveProfile?.quality??null,shadowsSuppressed:!activeProfile.preserveFrameEffects&&(economicalShadows()||budget.snapshot().degraded)}),configure(next){
  if(busy){pendingProfile=next;return;}configure(next);
 },resetTiming:clearTiming,setLiveProfile(next){
  liveProfile=next;
  if(busy){pendingProfile=next;return;}
  configure(next);
 }};
 if(dispose)renderer.dispose=()=>{disposed=true;doc?.removeEventListener?.('visibilitychange',clearTiming);dispose();};
 renderer.frameBudget=api;return api;
}
