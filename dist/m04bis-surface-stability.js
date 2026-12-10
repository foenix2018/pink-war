// Conservative footprint reservation: generated puddles must never share two
// translucent triangles at the same depth. Wetness sits below floor markings.
export function reserveM04WetPatch(patches,x,z,w,d){
 if(patches.some(p=>Math.abs(p.x-x)<p.w+w&&Math.abs(p.z-z)<p.d+d))return false;
 patches.push({x,z,w,d});return true;
}
