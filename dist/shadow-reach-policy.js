// World units are metres. Fade the received shadow, not the scene, character
// or light. The last five metres read as a soft transition without popping.
export const SHADOW_FADE_START=15;
export const SHADOW_REACH=20;
export function shadowReachWeight(distance){
 if(!Number.isFinite(distance))return 0;
 const t=Math.max(0,Math.min(1,(distance-SHADOW_FADE_START)/(SHADOW_REACH-SHADOW_FADE_START)));
 return 1-t*t*(3-2*t);
}
export function setShadowFocus(scene,point){
 if(!scene||!Number.isFinite(point?.x)||!Number.isFinite(point?.z))return;
 const y=point.elevation??point.y??0;
 const focus=scene.userData.pwShadowFocus??=( {x:0,y:0,z:0} );
 focus.x=point.x;focus.y=Number.isFinite(y)?y:0;focus.z=point.z;
}
export function shadowOverlay(material){
 if(!material.userData.pwShadowOverlay){
  material.userData.pwShadowOverlay=true;
  const original=material.customProgramCacheKey;
  material.customProgramCacheKey=function(){return (original?.call(this)??'')+'|pw-overlay-reach';};
 }
 return material;
}
