import {shadowsEnabled,getShadowMode} from './shadow-options.js';
// Resolution follows sustained foreground frame cost, never a single loading hitch.
// CSS/HUD size, world geometry, movement speed and offscreen/XR renders stay intact.
export function createFrameBudget({enabled=true,minScale=.55,slowFrame=36,downshift=.85,boost=.05}={}){
 let scale=1,average=0,samples=0,total=0,fastWindows=0,warmup=2,degraded=false,window=[];
 function resetWindow(){samples=0;total=0;fastWindows=0;window=[];}
 const snapshot=()=>({enabled,scale,average,degraded});
 return {snapshot,reset(){resetWindow();warmup=2;},sample(ms){
  if(!enabled)return snapshot();
  if(!Number.isFinite(ms)||ms<=0||ms>5000){resetWindow();return snapshot();}
  if(warmup){warmup--;return snapshot();}
  ms=Math.min(ms,1000);samples++;total+=ms;window.push(ms);
  if(total<600||samples<6)return snapshot();
  // Trim one outlier at each end so shader compilation cannot trigger a downgrade.
  const sorted=window.sort((a,b)=>a-b).slice(1,-1);
  average=sorted.reduce((sum,value)=>sum+value,0)/sorted.length;window=[];samples=total=0;
  if(average>slowFrame){scale=Math.max(minScale,scale*downshift);fastWindows=0;degraded=scale<.85||average>45;}
  else if(average<23){
   if(++fastWindows>=4){scale=Math.min(1,scale+boost);fastWindows=0;if(scale===1)degraded=false;}
  }else fastWindows=0;
  return snapshot();
 }};
}

const frameSettings=p=>({enabled:!!p.adaptive,minScale:p.frameMinimumScale,
 slowFrame:p.frameTargetMs??(p.economy?30:36),downshift:p.detailAdaptive?.91:.85,boost:p.detailAdaptive?.035:.05});
export function installRenderBudget(renderer,profile={},now=()=>performance.now()){
 if(renderer.frameBudget||!renderer.render||!renderer.setPixelRatio)return renderer.frameBudget;
 const render=renderer.render.bind(renderer),renderAsync=renderer.renderAsync?.bind(renderer);
 const setRatio=renderer.setPixelRatio.bind(renderer),setSize=renderer.setSize?.bind(renderer),dispose=renderer.dispose?.bind(renderer);
 let activeProfile=profile,budget=createFrameBudget(frameSettings(profile)),baseRatio=renderer.getPixelRatio?.()||1;
 let liveProfile=null,w=1,h=1;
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
 renderer.setPixelRatio=value=>{baseRatio=value;if(busy){pendingRatio=true;return;}return setRatio(drawRatio());};
 if(setSize)renderer.setSize=(width,height,updateStyle)=>{
  const changed=width!==w||height!==h;w=width;h=height;
  const result=setSize(width,height,updateStyle);
  if(liveProfile&&changed){if(busy)pendingRatio=true;else setRatio(drawRatio());}
  return result;
 };
 function configure(next){effects(false);activeProfile=liveProfile||next;next=activeProfile;budget=createFrameBudget(frameSettings(next));last=null;setRatio(drawRatio());}
 const main=(scene,camera)=>!busy&&!disposed&&scene?.isScene&&(camera?.isPerspectiveCamera||activeProfile.orthographicBudget&&camera?.isOrthographicCamera)
  &&!renderer.xr?.isPresenting&&!renderer.getRenderTarget?.()&&!renderer.getScissorTest?.();
 function draw(original,scene,camera,args){
  if(!main(scene,camera))return original(scene,camera,...args);
  if(pendingProfile){configure(pendingProfile);pendingProfile=null;}
  if(pendingRatio){setRatio(drawRatio());pendingRatio=false;}
  const time=now();
  if(foreground()){
   const previous=budget.snapshot();
   if(last!==null){const next=budget.sample(time-last);if(next.scale!==previous.scale)setRatio(drawRatio());}
   last=time;effects(!activeProfile.preserveFrameEffects&&(budget.snapshot().degraded||economicalShadows()));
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
 },setLiveProfile(next){
  liveProfile=next;
  if(busy){pendingProfile=next;return;}
  configure(next);
 }};
 if(dispose)renderer.dispose=()=>{disposed=true;dispose();};
 renderer.frameBudget=api;return api;
}
