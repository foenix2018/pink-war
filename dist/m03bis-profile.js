export const isM03bis=pathname=>String(pathname??'').endsWith('/niveau3bis.html');
export const M03BIS_URL='./niveau3bis.html';
export const M03BIS_REVISION='m03bis-urban-v1';

// High retains the geometry and asset art. Adapt the drawing buffer
// independently of the HUD; no new render target and no effects cut.
export function m03bisGraphicsProfile(profile,quality){
 if(quality!=='high'||profile.headset||!(profile.phone||profile.mac))return profile;
 return {...profile,adaptive:true,preserveFrameEffects:true,
  frameMinimumScale:.70,frameTargetMs:profile.phone?28:25,
  maxPixels:Math.min(profile.maxPixels,profile.phone?560000:1300000),
  pixelRatioCap:Math.min(profile.pixelRatioCap,profile.phone?1.15:1.55)
 };
}
