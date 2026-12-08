import {hubProfile} from './hub-performance.js?v=hub-ios-ultra-1';
// The first refuge image must not depend on either the playable armor rig,
// its second copy in the capsule or the renderer for the city behind the glass.
export function refugeStartupPolicy(graphics,{safe=false,quality='auto',preferCompatible=true}={}){
 const staged=!!(graphics.phone||graphics.economy||safe),mobileBudget=!!(graphics.phone||safe),renderProfile=hubProfile(graphics,safe?'low':quality,{preferCompatible});
 return {staged,safe,previewWidth:staged?256:384,
  civilTextureEdge:safe?384:graphics.phone?512:graphics.economy?768:0,
  startInFirstPerson:!!safe,
  render:renderProfile.iosUltra&&!safe?{...renderProfile,antialias:false}:staged?{...renderProfile,antialias:false,shadows:false,
   pixelRatioCap:Math.min(graphics.pixelRatioCap,mobileBudget ? .82 : 1),maxPixels:Math.min(renderProfile.maxPixels,mobileBudget?550000:690000)}:renderProfile};
}
export function canLoadRefugeExterior(camera,{staged=false,inspection=false,firstFrame=true,wideView=false}={}){
 if(!camera||inspection||!firstFrame)return false;
 return !staged||wideView||camera.position.y>-1&&camera.position.z<-2;
}
export function refugeRecoveryURL(href){
 const url=new URL(href);url.searchParams.set('safe','1');url.searchParams.set('renderer','webgl');return url.href;
}
