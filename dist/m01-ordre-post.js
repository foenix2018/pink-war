import {FIELD_SECTORS,canOccupy} from './m01bis-world.js';

// The introductory human holds one small service sector, not the fire station,
// evacuation route, archive visitors' areas or the greenhouse boss encounter.
export const M01_ORDRE_STAGE=15;
export const M01_ORDRE_STATIONS=Object.freeze([Object.freeze({
 id:'m01-viaduc',label:'Relais d’ORDRE sous le viaduc',stage:M01_ORDRE_STAGE,
 x:69.5,y:0,z:-91,yaw:Math.atan2(-1.72,4.16),
 route:Object.freeze([[68.7,-90.46],[68.9,-89.04],[69.5,-91]].map(Object.freeze)),
 bounds:Object.freeze([66.5,73.2,-93.9,-87.5])
})]);
export function m01GuardSectorWalkable(x,z,r=.29){
 const box=FIELD_SECTORS[M01_ORDRE_STAGE].bounds;
 return x-r>=box.minX&&x+r<=box.maxX&&z-r>=box.minZ&&z+r<=box.maxZ&&canOccupy(x,z,r,...Array(10).fill(true));
}
