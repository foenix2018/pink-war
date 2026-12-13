import {exitGrateAt} from './m16-exit-handoff-plan.js?v=1';
import {evacLinkAt} from './m16-evac-plan.js?v=m16-evac-1';
import {escapeGrateAt,escapeFloorAt} from './m16-escape-tunnel-plan.js?v=m16-escape-1';
import {maintenanceGrateAt} from './m16-maintenance-plan.js?v=m16-maint-2';
import {coveredConcreteAt} from './m16-corridor-finish-plan.js?v=m16-maint-2';
export {m15TrailSamples as m16TrailSamples} from './m15-floor-spec.js';

export const ROOM_FLOORS=Object.freeze({
 archives:{material:'archiveFloor',tile:2.55,sound:'concrete'},
 medical:{material:'medicalFloor',tile:1.55,sound:'concrete'},
 memory:{material:'memoryFloor',tile:2.55,sound:'concrete'},
 maintenance:{material:'archiveFloor',tile:2.55,sound:'concrete'},
 security:{material:'securityFloor',tile:2.55,sound:'concrete'},
 tunnel:{material:'archiveFloor',tile:2.55,sound:'concrete'},
});
export const APRONS=Object.freeze({
 access:{material:'securityFloor',tile:2.55,sound:'concrete'},
 arena:{material:'securityFloor',tile:2.55,sound:'concrete'},
 evac:{material:'helipadFloor',tile:2.55,sound:'concrete'},
 'archive-service':{material:'archiveFloor',tile:2.55,sound:'concrete'},
 'medical-service':{material:'securityFloor',tile:2.55,sound:'concrete'},
 'evac-service':{material:'helipadFloor',tile:2.55,sound:'concrete'},
});
export const PRIMARY_PATH=Object.freeze({width:4.8,tile:2.7,points:[
 [-150,110],[-150,70],[-105,70],[-45,70],[-45,0],[30,0],[30,-65],[105,-65],[105,20],[105,87],[135,87],[135,110],
]});
export const SECONDARY_TILE=3.15;
export const SECONDARY_WIDTH=3.5;
const inFace=(x,z,r)=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2;
function nearLine(x,z,points,r){
 for(let i=1;i<points.length;i++){
  const [a,b]=points.slice(i-1,i+1),dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<=r)return true;
 }
 return false;
}
export function floorSound(x,z,rooms,aprons){
 if(maintenanceGrateAt(x,z)||escapeGrateAt(x,z)||exitGrateAt(x,z))return 'metal';
 if(escapeFloorAt(x,z)||evacLinkAt(x,z))return 'concrete';
 const room=rooms.find(r=>inFace(x,z,r));if(room&&ROOM_FLOORS[room.id])return ROOM_FLOORS[room.id].sound;
 if(coveredConcreteAt(x,z))return 'concrete';
 if(aprons.some(r=>APRONS[r.id]&&inFace(x,z,r)))return 'concrete';
 if(nearLine(x,z,PRIMARY_PATH.points,PRIMARY_PATH.width/2))return 'tarmac';
 return 'gravel';
}
