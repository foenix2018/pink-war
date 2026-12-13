const ref=(id,x,z,w,d,yaw=0)=>Object.freeze({id,x,z,w,d,yaw});
export const ANNEX_CARE_SOLIDS=Object.freeze([
 ref('attente',22.58,-59.28,.72,.82),
 ref('linge',22.59,-62.34,.68,.67),
 ref('service',32.00,-62.89,.71,.67)
]);
export const ANNEX_CARE_FOOTPRINTS=Object.freeze(ANNEX_CARE_SOLIDS.map(({x,z,w,d})=>Object.freeze([x,z,w/2,d/2])));
export const ANNEX_MONITORS=Object.freeze([
 Object.freeze({x:33.69,z:-57.61,yaw:-Math.PI/2}),
 Object.freeze({x:33.69,z:-61.25,yaw:-Math.PI/2}),
 Object.freeze({x:22.29,z:-61.54,yaw:Math.PI/2}),
]);
