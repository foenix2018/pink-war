import {M02_PURPOSE_LAYOUT} from './m02bis-purpose-layout.js?v=usages-1';
// Fixed inventories use exactly the same footprint during rendering and walking.
export const M02_SERVICE_FURNITURE=Object.freeze({
 clinic:Object.freeze({x:23.99,z:87.88,hx:.442,hz:.369,height:1.04}),
 radio:Object.freeze({x:36.71,z:86.69,hx:.515,hz:.421,height:1.13})
});
const fixed=[...Object.values(M02_SERVICE_FURNITURE),...Object.values(M02_PURPOSE_LAYOUT).flat()];
export function serviceFurnitureAt(x,z,r=.27){
 return fixed.find(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r)??null;
}
// Old checkpoints may stand inside a new cart. Search only just beyond that cart
// in the same room, never beyond another boundary or into another checkpoint.
export function recoverM02ServicePosition(x,z,can){
 if(can(x,z))return {x,z};
 const prop=serviceFurnitureAt(x,z);
 if(!prop)return null;
 let best=null,dist=Infinity;
 for(const [a,b] of [
  [prop.x-prop.hx-.29,z],[prop.x+prop.hx+.29,z],[x,prop.z-prop.hz-.29],[x,prop.z+prop.hz+.29],
  [prop.x-prop.hx-.37,prop.z-prop.hz-.37],[prop.x+prop.hx+.37,prop.z-prop.hz-.37],
  [prop.x-prop.hx-.37,prop.z+prop.hz+.37],[prop.x+prop.hx+.37,prop.z+prop.hz+.37]
 ]){
  const n=Math.hypot(a-x,b-z);
  if(n<dist&&n<1.6&&can(a,b)){best={x:a,z:b};dist=n;}
 }
 return best;
}
