// The first refuge image must not depend on either the playable armor rig,
// its second copy in the capsule or the renderer for the city behind the glass.
export function refugeStartupPolicy(graphics,{safe=false}={}){
 const staged=!!(graphics.phone||safe);
 return {staged,safe,previewWidth:staged?256:384,
  startInFirstPerson:!!safe,
  render:staged?{...graphics,antialias:false,shadows:false,
   pixelRatioCap:Math.min(graphics.pixelRatioCap,.82),maxPixels:Math.min(graphics.maxPixels,550000)}:graphics};
}
export function canLoadRefugeExterior(camera,{staged=false,inspection=false,firstFrame=true,wideView=false}={}){
 if(!camera||inspection||!firstFrame)return false;
 return !staged||wideView||camera.position.y>-1&&camera.position.z<-2;
}
export function refugeRecoveryURL(href){
 const url=new URL(href);url.searchParams.set('safe','1');url.searchParams.set('renderer','webgl');return url.href;
}
