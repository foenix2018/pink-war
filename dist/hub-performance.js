// Specialize only the Retina Mac scene buffer. HUD, console UI and textures
// stay at their own resolutions; explicit High and immersive modes are untouched.
export function hubMacProfile(profile,quality,{preferCompatible=true}={}){
 const limits={auto:380000,balanced:470000,low:330000,performance:300000};
 if(!profile.economy||!limits[quality])return profile;
 return {...profile,maxPixels:Math.min(profile.maxPixels,limits[quality]),preferWebGL:profile.preferWebGL||preferCompatible};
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
