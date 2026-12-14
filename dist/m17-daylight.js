import {mountDaylightBays} from './campaign-aperture-daylight.js';
import {M17_DAYLIGHT_BAYS} from './m17-daylight-bake.js';

// One world-space direction from the city to the sun, for the sky, shadows and every opening.
export const M17_SUN=Object.freeze([44,91,36]);
export function createM17Daylight(T,root,{compact=false}={}){
 return mountDaylightBays(T,root,M17_DAYLIGHT_BAYS,{low:compact,sunDirection:M17_SUN,
   groundStrength:.85,dustStrength:.38,name:'M17 · soleil traversant',radius:27,maxActive:compact?2:3});
}
