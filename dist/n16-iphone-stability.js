const caps=Object.freeze({auto:.87,balanced:.90,high:.96,low:.78,performance:.72});
export function n16IphoneStability(profile,{inspection=false,safe=false}={}){
 if(!profile?.iphone||profile.headset||inspection)return profile;
 const cap=Math.min(caps[profile.quality]??caps.auto,safe?.76:1);
 return {...profile,adaptive:true,pixelRatioCap:Math.min(profile.pixelRatioCap,cap),
  maxPixels:Math.min(profile.maxPixels,safe?310000:480000),
  frameMinimumScale:Math.min(profile.frameMinimumScale??.60,safe?.57:.62),
  frameTargetMs:Math.min(profile.frameTargetMs??24,22),
  // Only here: do not restore the full expensive drawing buffer while still
  // experiencing extreme frame times. Stable windows still recover normally.
  frameHoldWhenSlow:true};
}
export function n16RecoveryURL(href,{checkpointStarted=false}={}){
 const u=new URL(href);u.searchParams.set('renderer','webgl');u.searchParams.set('safe','1');
 if(checkpointStarted)u.searchParams.set('resume','1');return u.href;
}
