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
 return {staged,safe,compact,eagerGpuWarmup:!compact,previewWidth:staged?256:384,
  civilTextureEdge:compact?320:graphics.phone?512:graphics.economy?768:0,
  startInFirstPerson:compact,
  render:compact?{...renderProfile,preferWebGL:true,antialias:false,shadows:false,
   pixelRatioCap:Math.min(renderProfile.pixelRatioCap,safe?.68:.82),maxPixels:Math.min(renderProfile.maxPixels,safe?190000:330000),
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

// L'iPhone peut couper l'affichage 3D en pleine partie. La page repart au même endroit ; à la deuxième coupure en cinq minutes, en mode léger.
const cleReprise=hero=>'pink-wars-refuge-reprise:'+hero,DELAI_REPRISE=300000;
export function noterCoupure(storage,hero,pose,now=Date.now()){
 let fois=[];try{fois=JSON.parse(storage?.getItem(cleReprise(hero))||'{}').fois||[];}catch{}
 fois=[...fois.filter(t=>now>=t&&now-t<DELAI_REPRISE),now];
 try{storage?.setItem(cleReprise(hero),JSON.stringify({pose,t:now,fois}));}catch{return {leger:true,fois:fois.length};}
 return {leger:fois.length>1,fois:fois.length};
}
/** Lue une seule fois ; le compte des coupures récentes reste. */
export function lireReprise(storage,hero,now=Date.now()){
 try{
  const r=JSON.parse(storage?.getItem(cleReprise(hero))||'null');if(!r?.pose)return null;
  storage.setItem(cleReprise(hero),JSON.stringify({fois:r.fois||[]}));
  const p=r.pose;return now>=r.t&&now-r.t<120000&&[p.x,p.z,p.elevation,p.yaw].every(Number.isFinite)?p:null;
 }catch{return null;}
}

// A failed mobile startup can be followed by a WebKit process reload before
// any JavaScript error handler runs. The flag is transient and excludes saves.
export function beginRefugeMobileBoot(storage,hero,{safe=false,now=Date.now()}={}){
 const key='pink-wars-refuge-current-boot:'+hero;
 const clear=()=>{try{storage?.removeItem(key);}catch{}};
 if(safe){clear();return {recover:false,clear};}
 let recover=false;
 try{
  const prev=Number(storage?.getItem(key)||0);
  recover=prev>0&&now>=prev&&now-prev<120000;
  if(recover)clear();else storage?.setItem(key,String(now));
 }catch{}
 return {recover,clear};
}
