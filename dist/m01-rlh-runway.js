// Worn bituminous surface from Red Line Heat’s taxiways and runway links.
export const RLH_RUNWAY_ALBEDO='urban/rlh-worn-asphalt-fine.webp';
export const RLH_RUNWAY_BASE=0x2e3236;
export const RLH_RUNWAY_ROUGHNESS=.97;
export function configureRunwayTexture(T,t,uvMeters,{flipY=true,low=false}={}){
 t.flipY=flipY;t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.repeat.set(uvMeters/20,uvMeters/20);t.anisotropy=low?4:8;t.needsUpdate=true;
 return t;
}
export function applyRunwaySurface(m,t){
 m.map=t;m.color.setHex(0xffffff);m.normalMap=null;m.bumpMap=null;
 m.roughnessMap=null;m.roughness=RLH_RUNWAY_ROUGHNESS;m.metalness=0;
 m.envMapIntensity=Math.min(m.envMapIntensity??1,.16);
 m.needsUpdate=true;
}
