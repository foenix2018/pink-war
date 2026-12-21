// Meta Quest only: headset compositor controls are separate from CSS canvas size.
// Keep a stable render target for both eyes; adapt peripheral detail at runtime.
const sessions=new WeakMap();
const presets=Object.freeze({
 low:[.71,.78],performance:[.72,.79],auto:[.79,.65],balanced:[.83,.62],high:[.90,.55]
});
export const isMetaQuest=(environment={})=>/\b(?:OculusBrowser|Quest)(?:\b|\d)/i.test(environment.userAgent||'');
export function rememberQuestQuality(renderer,quality){
 if(renderer&&Object.hasOwn(presets,quality))sessions.set(renderer,quality);
}
export function configureQuestXR(renderer,environment,{scale=.90,foveation=.55,quality}={}){
 const chosen=quality??(renderer&&sessions.get(renderer))??'auto';
 if(isMetaQuest(environment)){
  const [cap,detail]=Object.hasOwn(presets,chosen)?presets[chosen]:presets.auto;
  scale=Math.min(scale,cap);
  foveation=Math.max(foveation,detail);
 }
 // Scale must be set before setSession, never while a compositor layer is active.
 if(!renderer?.xr?.isPresenting)renderer?.xr?.setFramebufferScaleFactor?.(scale);
 renderer?.xr?.setFoveation?.(foveation);
 return {scale,foveation};
}
