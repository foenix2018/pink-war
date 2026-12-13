// Artistic footprint only. Never feed these values back into collision or damage.
const chassis=Object.freeze({
 probe:1.75, sensor:1.95, rec02:2.1, rec03:2.35, rec04:2.6, turret:3, scuttler:2.45, seer:3.25, spectre:3.5,
 bulwark:4.65, brute:5.25, bastion:6.25, cerbere:6.6, se04:7.2, sentinel:7.2
});
const positive=(n,fallback)=>Number.isFinite(n)&&n>0?n:fallback;
export function blastRadius(radius){
 return Math.max(.5,Math.min(10,positive(radius,5.5)));
}
export function chassisRadius(form,scale){
 // Roots already include elite and room scaling. Ignore animated extremities and held props.
 const k=Number.isFinite(scale)?positive(scale,1):scale?Math.cbrt(positive(scale.x,1)*positive(scale.y,1)*positive(scale.z,1)):1;
 return blastRadius((chassis[form]??3.8)*k);
}
export function explosionProfile(radius){
 radius=blastRadius(radius);
 const power=Math.min(1,Math.max(0,(radius-1)/7));
 return {radius,power,tempo:.64+.44*power,rate:1.29-.55*power,
  gain:.54+.42*power,duration:.64+1.54*power};
}
