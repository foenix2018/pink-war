// Fixed authored volume of the visible rain in the Bas-Niveaux.
export const M02_RAIN=Object.freeze({x1:-39,x2:39,z1:-82,z2:80});
export function m02RainMix(p,cover=0){
 if(!p)return null;
 const {x1,x2,z1,z2}=M02_RAIN;
 const distance=Math.hypot(Math.max(0,x1-p.x,p.x-x2),Math.max(0,z1-p.z,p.z-z2));
 return {rain:.63*Math.max(0,1-distance/9),cover};
}
