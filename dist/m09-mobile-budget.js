// N09 only: preserve authored High materials, shadows, optics and geometry.
// Budget the foreground drawable on iPhone WebGL; the shared adaptive render
// budget still lowers scale on sustained slow frames and recovers gradually.
const finite=(v,f)=>Number.isFinite(v)&&v>0?v:f;
function viewport({width=globalThis.innerWidth,height=globalThis.innerHeight}={}){
 return {width:finite(width,393),height:finite(height,852)};
}
export function n09MobileProfile(profile={},options={}){
 if(!profile.iphone||profile.headset)return profile;
 const {width,height}=viewport(options),portrait=height>=width,safe=!!options.safe;
 const pixels=safe?220000:portrait?325000:350000;
 const ratio=safe?.75:portrait?.99:1.04;
 return {...profile,
  // This is headroom, not a forced Low artwork tier. At 393×852 this caps
  // the old 451×979 drawable to ~387×839 (≤325k pixels).
  maxPixels:Math.min(finite(profile.maxPixels,pixels),pixels),
  pixelRatioCap:Math.min(finite(profile.pixelRatioCap,ratio),ratio),
  adaptive:true,frameHoldWhenSlow:true,
  frameMinimumScale:Math.min(finite(profile.frameMinimumScale,.71),safe?.62:.71),
  frameRecoveryWindows:Math.max(profile.frameRecoveryWindows??6,6),
  // Even when a reduction does not improve geometric submission time, don't
  // return to full DPR while GPU/CPU pressure remains. Stable fast windows
  // in the native shared budget still recover resolution naturally.
  preserveFrameEffects:profile.preserveFrameEffects
 };
}
/** Protect live quality changes via the shared pause settings, as well as
 * explicit renderer reconfiguration. No new RAF, render pass or controller. */
export function installN09MobileBudget(renderer,{
 getViewport=()=>({width:globalThis.innerWidth,height:globalThis.innerHeight}),
 isSafe=()=>false
}={}){
 const b=renderer?.frameBudget;if(!b||b.n09MobileBudget)return b;
 for(const key of ['configure','setLiveProfile']){
  const method=b[key];if(typeof method!=='function')continue;
  b[key]=function(profile){return method.call(this,n09MobileProfile(profile,{...getViewport(),safe:isSafe()}));};
 }
 b.n09MobileBudget=true;return b;
}
export function n09MobileSnapshot(renderer){
 const b=renderer?.frameBudget?.stats?.()??{},info=renderer?.info??{},memory=info.memory??{},render=info.render??{},canvas=renderer?.domElement;
 return {
  quality:b.quality??null,scale:b.scale??null,ratio:b.pixelRatio??null,baseRatio:b.baseRatio??null,
  averageMs:b.average??null,p90Ms:b.p90??null,degraded:!!b.degraded,
  width:canvas?.width??0,height:canvas?.height??0,pixels:(canvas?.width??0)*(canvas?.height??0),
  geometries:memory.geometries??null,textures:memory.textures??null,programs:info.programs?.length??null,
  draws:render.calls??null,triangles:render.triangles??null
 };
}
export function n09MobileMetricLines(renderer){
 const b=n09MobileSnapshot(renderer),num=v=>Number.isFinite(v)?v.toFixed(2):'n.d.';
 return [
  'N09 · résolution '+b.width+'×'+b.height+' ('+b.pixels+' px) · échelle '+num(b.scale)+' · DPR '+num(b.ratio)+' / '+num(b.baseRatio),
  'N09 · cadence rendu lissée '+num(b.averageMs)+' ms · p90 '+num(b.p90Ms)+' ms · géométries '+(b.geometries??'n.d.')+' · textures '+(b.textures??'n.d.')+' · programmes '+(b.programs??'n.d.'),
  'N09 · compteurs Three.js (dernier passage) : '+(b.draws??'n.d.')+' dessins · '+(b.triangles??'n.d.')+' triangles'
 ];
}
