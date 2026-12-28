import {compactMissionArt,usesLightMissionArt} from './mission-quality.js';

// N15 has an authored compact Blender variant and matching baked PBR textures.
// On phones load that matched set even when High is selected. Keep the requested
// renderer tier, controls, effects and campaign data unchanged; do not silently
// turn the whole game to Economy. Full geometry remains available for inspection.
export function m15StartupBudget(profile,quality,{inspection=false}={}){
 const light=usesLightMissionArt(quality)||compactMissionArt(profile,quality);
 const phonePlay=!!profile.phone&&!inspection;
 const compactArt=light||!!profile.phone&&(quality!=='high'||phonePlay);
 return Object.freeze({compactArt,artQuality:light?'low':quality==='high'&&!compactArt?'high':'normal',
  heroTextureEdge:!inspection&&(phonePlay||profile.economy)?512:0});
}

// Do not leave Safari on a still cover indefinitely when a required asset
// or rig has stalled. A rejected required stage goes through the existing
// retry screen, without rendering a half-constructed world.
export async function awaitM15StartupStage(task,label,timeout=45000){
 let timer;
 try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+' : délai dépassé. Vérifie la connexion puis réessaie.')),timeout);})]);}
 finally{clearTimeout(timer);}
}
