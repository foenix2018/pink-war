// Retina Mac hubs can keep the requested assets, maps and grading while the
// scene buffer tracks available frame time. Never use Economy art in Ultra.
export function hubProfile(profile,quality,{preferCompatible=true}={}){
 // iOS keeps staged geometry/avatars and WebGL 2. Spend the mobile budget
 // on textured surfaces and cached scene shadows, not a Retina-sized buffer.
 if(profile.ios&&profile.phone&&!profile.headset&&!profile.compatible&&quality==='high'){
  return {...profile,hubUltra:true,iosUltra:true,artQuality:'high',preferWebGL:true,
   maxPixels:Math.min(profile.maxPixels,520000),pixelRatioCap:Math.min(profile.pixelRatioCap,1.15),
   adaptive:true,frameTargetMs:29,frameMinimumScale:.70,preserveFrameEffects:true};
 }
 if(profile.mac&&!profile.ios&&!profile.headset&&quality==='high'){
  return {...profile,hubUltra:true,artQuality:'high',maxPixels:Math.min(profile.maxPixels,1450000),
   preferWebGL:profile.preferWebGL||preferCompatible,adaptive:true,frameTargetMs:25,frameMinimumScale:.72,
   preserveFrameEffects:true,gradeSceneSamples:2};
 }
 const limits={auto:380000,balanced:470000,low:330000,performance:300000};
 if(!profile.economy||!limits[quality])return profile;
 return {...profile,maxPixels:Math.min(profile.maxPixels,limits[quality]),preferWebGL:profile.preferWebGL||preferCompatible};
}

export const hubMacProfile=hubProfile; // Backward-compatible name for existing consumers.

// Keep full-quality shadow maps, but do not rebuild them at display rate.
// New viewpoints/transfers are invalidated immediately; running actors get
// a more frequent update than the background animation of the refuge.
export function createRefugeShadowCadence({mobile=false}={}){
 let last=-Infinity,previous=null;
 return {
  reset(){last=-Infinity;previous=null;},
  due(ms,{key,moving=false}){
   if(!Number.isFinite(ms))return false;
   if(key===previous&&ms>=last&&ms-last<(mobile?(moving?100:230):(moving?83:170)))return false;
   previous=key;last=ms;return true;
  }
 };
}

// Avoid thousands of widened-box copies each second for a short camera boom.
// A simple X/Z rejection never removes a possible exact segment hit.
export function refugeCameraClearance(start,end,statics,doors,ignoreKind,segmentBox){
 const loX=Math.min(start.x,end.x),hiX=Math.max(start.x,end.x),loZ=Math.min(start.z,end.z),hiZ=Math.max(start.z,end.z);
 let fraction=1;
 for(const boxes of [statics,doors])for(const box of boxes){
  if(box.noCollision||box.kind===ignoreKind&&ignoreKind)continue;
  const hx=box.hx+.10,hz=box.hz+.10;
  const rotated=box.collisionYaw??box.surfaceYaw??0,rx=rotated?hx+hz:hx,rz=rotated?hx+hz:hz;
  if(box.x+rx<loX||box.x-rx>hiX||box.z+rz<loZ||box.z-rz>hiZ)continue;
  const hit=segmentBox(start,end,{...box,hx,hz});
  if(hit!==null)fraction=Math.min(fraction,Math.max(.10,hit-.04));
 }
 return fraction;
}
