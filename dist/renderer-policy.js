import {installPWColorGrade} from './pw-color-grade.js';
import {installRenderBudget} from './render-budget.js?v=fluidite-tous-2';
import {registerPauseGraphics} from './pause-graphics.js?v=1';
import {isMetaQuest,rememberQuestQuality} from './quest-render-budget.js';
// The wrapper's class is not its backend: WebGPURenderer can fall back to WebGL2.
export function rendererBackend(renderer){
 if(!renderer)return 'unavailable';
 if(renderer.backend?.isWebGPUBackend)return 'webgpu';
 if(renderer.backend?.isWebGLBackend||renderer.isWebGLRenderer)return 'webgl';
 return 'unknown';
}
export function rendererLabel(renderer){const backend=rendererBackend(renderer);return backend==='webgpu'?'WebGPU':backend==='webgl'?'WebGL 2':backend==='unavailable'?'En préparation':'Moteur indéterminé';}
// Shared launch policy. A published GPU API is not proof that an adapter can
// initialise; iOS uses the mature WebGL path until the real device is measured.
export function graphicsProfile(environment={},quality='auto',forceWebGL=false){
  const ua=environment.userAgent||'',touch=environment.maxTouchPoints||0;
  const ios=/iPhone|iPad|iPod/i.test(ua)||(environment.platform==='MacIntel'&&touch>1);
  const quest=isMetaQuest(environment),headset=quest||/OculusBrowser|Quest|PicoBrowser/i.test(ua);
  const questEconomy=quest&&quality!=='high';
  const phone=!headset&&(ios||/Android.*Mobile/i.test(ua));
  const iphone=phone&&/iPhone|iPod/i.test(ua);
  // Stay crisp at launch; only the iPhone's foreground scene adapts earlier.
  const iphonePriority=iphone&&['auto','balanced','low','performance'].includes(quality);
  const compatible=environment.rendererHint==='webgl';
  const mac=!ios&&(/Macintosh|Mac OS X/i.test(ua)||/^Mac/i.test(environment.platform||''));
  // Un PC tactile avec souris attachée garde son interface desktop, mais pas le coût Retina.
  const tablet=!headset&&((/Windows/i.test(ua)||/^Win/i.test(environment.platform||''))&&touch>1||/Android/i.test(ua)&&!phone);
  const tabletEconomy=tablet&&quality!=='high';
  const fast=quality==='performance'&&!headset;
  const macEconomy=mac&&['auto','balanced','low','performance'].includes(quality);
  const economy=macEconomy||tabletEconomy;
  const mobileLow=phone&&(fast||quality==='low');
  // MacBooks share Apple GPU memory with the CPU. Budget the actual drawing buffer, not the CSS viewport.
  const macPixels=({performance:580000,low:660000,auto:720000,balanced:840000})[quality];
  const detailAdaptive=!headset&&quality==='high';
  const adaptive=detailAdaptive||!headset&&['auto','balanced','low','performance'].includes(quality);
  const detailPixels=phone?720000:tablet?1120000:mac?1550000:compatible?1600000:3200000;
  const tabletPixels=({performance:450000,low:510000,auto:610000,balanced:800000})[quality]??1150000;
  return {quality,ios,iphone,mac,phone,tablet,headset,quest,compatible,economy,adaptive,detailAdaptive,
    frameTargetMs:iphonePriority?20.5:phone?24:tablet?21.5:macEconomy?25:19.5,frameRecoveryMs:iphonePriority?17:phone?18.5:tablet?17.8:macEconomy?19:17.2,frameRecoveryWindows:iphonePriority?5:6,
    frameMinimumScale:detailAdaptive?(phone?.71:.70):iphonePriority?(fast||quality==='low'?.55:.60):undefined,
    preserveFrameEffects:detailAdaptive||['auto','balanced'].includes(quality),
    gradeSceneSamples:detailAdaptive&&(ios||tablet||mac||compatible)?2:undefined,
    pixelRatioCap:questEconomy?1:tabletEconomy?1:phone?(quality==='high'?1.15:fast?(iphone?.76:.82):mobileLow?.90:1):compatible||economy||fast?1:quality==='low'?1:quality==='balanced'?1.4:quality==='high'?2:1.8,
    preferWebGL:forceWebGL||quest||ios||compatible||!environment.gpu,
    antialias:!questEconomy&&!phone&&!compatible&&!economy&&!fast,shadows:!questEconomy&&!economy&&!fast&&!mobileLow,
    maxPixels:questEconomy?1050000:detailAdaptive?detailPixels:phone?(fast?(iphone?480000:550000):mobileLow?650000:750000):tabletEconomy?tabletPixels:macEconomy?macPixels:fast?850000:compatible?1100000:quality==='balanced'?2000000:quality==='high'?3200000:2400000,
    artQuality:detailAdaptive?'high':phone||compatible||economy||fast?'low':quality==='balanced'?'high':quality,skyWidth:questEconomy||phone||compatible||economy||fast||quality==='low'?1024:2048};
}

// Vesper's dense Blender scene favors the same mature backend as iPhone
// on desktop macOS. A renderer override remains useful for an A/B run;
// other levels, quality tiers and immersive compatibility rules are unchanged.
export function vesperGraphicsProfile(environment={},quality='auto',{renderer=null,immersive=false}={}){
 const profile=graphicsProfile(environment,quality,renderer==='webgl'||immersive);
 if((profile.mac||profile.tablet&&profile.economy)&&!profile.headset&&renderer!=='webgpu')return {...profile,preferWebGL:true};
 return profile;
}

export function renderPixelRatio(profile,deviceRatio,width,height){
  const requested=Math.min(Math.max(.1,Number(deviceRatio)||1),profile.pixelRatioCap);
  const budget=Math.sqrt(profile.maxPixels/Math.max(1,width*height));
  return Math.max(.1,Math.min(requested,budget));
}

function deadline(promise,milliseconds,label){
  let timer;
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label)),milliseconds)})])
    .finally(()=>clearTimeout(timer));
}

export async function createCompatibleRenderer({canvas,WebGPU,WebGL,profile,timeout=6000}){
  let renderer,initialFailure=null,retired=false;
  const present=async r=>{/* Vérifier chaque shader à sa première apparition fige l’image (jusqu’à plusieurs dizaines de ms) : ?shaders=verif pour déboguer. */if(r.debug&&!/[?&]shaders=verif\b/.test(globalThis.location?.search??''))r.debug.checkShaderErrors=false;if(profile.quest)rememberQuestQuality(r,profile.quality);const {installShadowReach}=await import('./shadow-reach.js');installShadowReach(r);if(r.domElement?.ownerDocument)installPWColorGrade(r);if((r.backend?.isWebGPUBackend||r.isWebGLRenderer)&&!profile.phone&&!profile.headset&&!profile.compatible&&!['low','performance'].includes(profile.artQuality)&&r.domElement?.ownerDocument){const {installFPSGrade}=await import('./fps-grade.js?v=hub-ultra-1');installFPSGrade(r,profile);}if(r.domElement?.ownerDocument){const {installCelRenderer}=await import('./cel-renderer.js?v=refuge-direct-1');installCelRenderer(r,{refugeMobile:!!(profile.celRefuge&&profile.phone)});}const budget=installRenderBudget(r,profile);
   if(budget?.setLiveProfile&&!profile.headset){
    const env=r.domElement?.ownerDocument?.defaultView?.navigator;
    const compatible=rendererBackend(r)==='webgl'&&profile.compatible;
    const unregister=registerPauseGraphics(r.domElement,{quality:budget.quality,apply(quality){
     const selected=graphicsProfile({userAgent:env?.userAgent,platform:env?.platform,maxTouchPoints:env?.maxTouchPoints,gpu:env?.gpu,rendererHint:compatible?'webgl':undefined},quality);
     budget.setLiveProfile({...selected,orthographicBudget:true,liveQuality:quality});
    }});
    const release=r.dispose?.bind(r);if(release)r.dispose=()=>{unregister();release();};
   }
   return r;};
  const make=Renderer=>new Renderer({canvas,antialias:profile.antialias,alpha:false,powerPreference:profile.phone?'default':'high-performance'});
  if(!profile.preferWebGL){
    try{
      renderer=make(WebGPU);
      if(renderer.init){
        const candidate=renderer;
        const initialisation=Promise.resolve(candidate.init()).then(()=>{if(retired)try{candidate.dispose();}catch{}});
        await deadline(initialisation,timeout,'Initialisation WebGPU interrompue.');
      }
      await present(renderer);
      return {renderer,canvas,profile,initialFailure:rendererBackend(renderer)==='webgl'?'WebGPU indisponible : repli WebGL 2.':initialFailure};
    }catch(error){
      retired=true;
      initialFailure=error instanceof Error?error.message:String(error);
      try{renderer?.dispose();}catch{}
      // A canvas that already acquired a WebGPU context cannot switch its type.
      const previous=canvas;canvas=previous.cloneNode(false);
      canvas.removeAttribute?.('data-controls-bound');previous.replaceWith(canvas);
    }
  }
  renderer=make(WebGL);await present(renderer);
  return {renderer,canvas,profile,initialFailure};
}

export async function warmRenderer(renderer,scene,camera,{timeout=8000}={}){
  // WebGL compiles synchronously and then renders normally. Parallel shader
  // polling may never settle on a lost context; it must not gate iPhone entry.
  if(renderer.isWebGLRenderer){renderer.compile?.(scene,camera);return;}
  if(renderer.compileAsync)await deadline(renderer.compileAsync(scene,camera),timeout,'Préparation WebGPU interrompue.');
  else renderer.compile?.(scene,camera);
}
