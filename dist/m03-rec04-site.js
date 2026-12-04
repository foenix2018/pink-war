// Fixed fictional patrol track along the side of the convoy avenue.
export const M03_REC04_SITE=Object.freeze({x:10.9,y:0,z:-28.0,scale:.72,rx:.86,rz:1.04,flightHeight:3.26});
export function m03Rec04Patrol(site,t){
 const a=t*.66;
 return{x:site.x+Math.sin(a)*site.rx,y:site.y+site.flightHeight+Math.sin(t*1.9)*.13,z:site.z+Math.cos(a)*site.rz};
}
