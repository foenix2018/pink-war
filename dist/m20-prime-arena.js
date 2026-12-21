import {LOWER} from './m20-underground.mjs?v=1';
export const PRIME_SHIFT=LOWER-12;
// The containment annex branches south from the existing east service passage.
// Reflecting these same definitions in render, traversal and saves avoids invisible barriers.
export const PRIME_GATE=Object.freeze({x:145,z:-56,w:5.8,h:4.7});
export const PRIME_ENTRY=Object.freeze({x:145,z:-58.8,y:LOWER,yaw:0});
export const PRIME_GUIDE=Object.freeze({x:145,z:-51.1,y:12});
export const PRIME_EXIT=Object.freeze({x:145,z:-51.1,y:LOWER});
export const PRIME_APPROACH=Object.freeze({x:145,z:-45,y:12});
export const PRIME_BOUNDS=Object.freeze({x0:127,x1:163,z0:-92,z1:-56,bottom:LOWER,top:LOWER+15.2});
export const PRIME_ARENA_DECKS=Object.freeze([
 {id:'prime-annex-floor',x1:124,x2:166,z1:-96,z2:-53,h:12},
 {id:'prime-annex-approach',x1:140,x2:150,z1:-56,z2:-44,h:12},
]);
const {x0,x1,z0,z1,bottom,top}=PRIME_BOUNDS;
const H=top-bottom,span=x1-x0;
export const containmentPart=(id,x,z,w,d,h,y=bottom)=>Object.freeze({id,x,z,w,d,h,y});
export const PRIME_BULKHEADS=Object.freeze([
 containmentPart('south',145,z0,span,.80,H),
 containmentPart('east',x1,(z0+z1)/2,.8,z1-z0,H),
 containmentPart('west',x0,(z0+z1)/2,.8,z1-z0,H),
 containmentPart('entry-west',134.55,z1,15.10,.85,H),
 containmentPart('entry-east',155.45,z1,15.10,.85,H),
 containmentPart('header',145,z1,PRIME_GATE.w,.85,H-PRIME_GATE.h,bottom+PRIME_GATE.h),
]);
export const PRIME_COVERS=Object.freeze([
 containmentPart('capacitor-w',136.7,-65.8,2.1,1.08,1.64),
 containmentPart('capacitor-e',153.3,-65.8,2.1,1.08,1.64),
 containmentPart('capacitor-sw',136.7,-82.8,2.1,1.08,1.64),
 containmentPart('capacitor-se',153.3,-82.8,2.1,1.08,1.64),
]);
export function primeInside(p){return !!p&&p.elevation>LOWER-1&&p.elevation<top&&p.x>x0+.4&&p.x<x1-.4&&p.z>z0+.4&&p.z<z1-.7;}
export function primeArenaObstacles(gate){
 const c=({id,x,z,w,d,h,y})=>({id:'m20-prime-'+id,kind:'blindage',x,z,y,hx:w/2,hz:d/2,height:h,navPad:.12});
 const roof={id:'m20-prime-roof',kind:'blindage',x:145,z:(z0+z1)/2,y:top,hx:span/2,hz:(z1-z0)/2,height:.55,navPad:0};
 return [...PRIME_BULKHEADS,...PRIME_COVERS].map(c).concat(roof,gate==='locked'?c(containmentPart('gate',145,z1,PRIME_GATE.w,.54,PRIME_GATE.h)):[]);
}
