// The dense Vesper chapter needs a tighter screen budget on iPhone only.
// Camera, projection, combat, authored collisions and other devices are unchanged.
const screenBudget=Object.freeze({
 auto:[.86,420000],balanced:[.88,460000],high:[.96,535000],
 low:[.80,390000],performance:[.72,340000],
});
export function m17IphoneBudget(profile,inspection=false){
 if(!profile?.iphone||profile.headset||inspection)return profile;
 const [pixelRatioCap,maxPixels]=screenBudget[profile.quality]??screenBudget.auto;
 return {...profile,pixelRatioCap:Math.min(profile.pixelRatioCap,pixelRatioCap),
  maxPixels:Math.min(profile.maxPixels,maxPixels)};
}

// Graphics recovery must keep an already-created campaign checkpoint even
// if the original launch URL explicitly requested a new game. Other URL
// state (hero, suit, quality, creator flags) is not reset.
export function m17RecoveryURL(href,{checkpointStarted=false}={}){
 const u=new URL(href);u.searchParams.set('renderer','webgl');if(checkpointStarted)u.searchParams.set('resume','1');return u.href;
}
