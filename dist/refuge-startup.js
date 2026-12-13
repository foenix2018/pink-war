import {hubProfile} from './hub-performance.js?v=hub-ios-ultra-1';
// Compact Apple WebKit launches deliberately do not eagerly decode optional
// furniture, the full display catalogue and the separate exterior city.
export function compactRefugeBoot(graphics,{safe=false}={}){
 return !!(safe||graphics.ios&&graphics.phone&&!graphics.headset);
}
// The first refuge image must not depend on either the playable armor rig,
// its second copy in the capsule or the renderer for the city behind the glass.
export function refugeStartupPolicy(graphics,{safe=false,quality='auto',preferCompatible=true}={}){
 const staged=!!(graphics.phone||graphics.economy||safe),mobileBudget=!!(graphics.phone||safe),
  compact=compactRefugeBoot(graphics,{safe}),renderProfile=hubProfile(graphics,safe?'low':quality,{preferCompatible});
 return {staged,safe,compact,previewWidth:staged?256:384,
  civilTextureEdge:compact?320:graphics.phone?512:graphics.economy?768:0,
  startInFirstPerson:!!safe,
  render:compact?{...renderProfile,preferWebGL:true,antialias:false,shadows:false,
   pixelRatioCap:Math.min(renderProfile.pixelRatioCap,.82),maxPixels:Math.min(renderProfile.maxPixels,330000),
   adaptive:true,frameMinimumScale:.60,preserveFrameEffects:false}:renderProfile.iosUltra&&!safe?{...renderProfile,antialias:false}:staged?{...renderProfile,antialias:false,shadows:false,
   pixelRatioCap:Math.min(graphics.pixelRatioCap,mobileBudget ? .82 : 1),maxPixels:Math.min(renderProfile.maxPixels,mobileBudget?550000:690000)}:renderProfile};
}
export function canLoadRefugeExterior(camera,{staged=false,inspection=false,firstFrame=true,wideView=false}={}){
 if(!camera||inspection||!firstFrame)return false;
 return !staged||wideView||camera.position.y>-1&&camera.position.z<-2;
}
export function refugeRecoveryURL(href){
 const url=new URL(href);url.searchParams.set('safe','1');url.searchParams.set('renderer','webgl');return url.href;
}
