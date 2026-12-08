// Coordinates of the opening built in Blender; the remaining sectors have not been mapped.
// This module is for an isolated test entry, not the public campaign.
import * as Canon from './m03-layout.js';

const pin = (x,z,extra={}) => Object.freeze({x,z,...extra});
const locations = {
  ines: pin(-3.92,-19.4),
  alimentation: pin(-12.21,-15.67),
  dossier: pin(-14.85,-15.03),
  kit: pin(-18.54,-14.53)
};
const withLocation = (it, p) => Object.freeze({...it,x:p.x,z:p.z,y:0});
export const START = pin(-4.3,-1.2,{yaw:0});
export const AREAS = Object.freeze([
  Object.freeze({id:'annexe',label:'Annexe médicale · dispensaire du secteur 03', x1:-21.44,x2:-11.02,z1:-25.30,z2:-13.49,roof:3.05}),
  Object.freeze({id:'avenue',label:'Avenue des Secours · secteur 03',x1:-29,x2:29,z1:-70,z2:23})
]);
export const areaAt=(x,z)=>AREAS.find(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2)?.id||null;
const checkpoints = {
  arrivee: START,
  alimentation: pin(-9.30,-19.4,{yaw:Math.PI/2}),
  dossier: pin(-12.85,-16.10,{yaw:Math.PI}),
  kit: pin(-15.27,-19.4,{yaw:Math.PI/2}),
  atelier: pin(-9.3,-19.4,{yaw:-Math.PI/2})
};
const STAGES=Object.freeze(Canon.STAGES.map(s=>!checkpoints[s.id]?s:Object.freeze({
  ...s,checkpoint:checkpoints[s.id],
  ...(s.id==='alimentation'?{hint:'Coffret de réarmement à gauche en entrant dans l’annexe.'}:{})
})));
const INTERACTIONS=Object.freeze(Canon.INTERACTIONS.filter(i=>locations[i.id]).map(i=>withLocation(i,locations[i.id])));
const sourceAnnexe=Canon.ENCOUNTERS.annexe;
const annexe=Object.freeze({...sourceAnnexe,
  portal: pin(-2,-30),
  units:Object.freeze(sourceAnnexe.units.map((unit,i)=>Object.freeze({...unit,x:-3+i%3*3,z:-26-Math.floor(i/3)*3})))
});
export const reconstructionOpening = Object.freeze({
  ...Canon, START, AREAS, areaAt, STAGES, INTERACTIONS,
  VAN_PATH:Object.freeze(Canon.VAN_PATH.map((p,i)=>i===0?Object.freeze({...p,x:-5.9,z:-19.4}):i===1?Object.freeze({...p,x:-5.9,z:-28}):p)),
  ENCOUNTERS:Object.freeze({...Canon.ENCOUNTERS,annexe}),
  SUPPLIES:Object.freeze([]), CHECKPOINT_POSTS:Object.freeze([]), extraObstacles:()=>[]
});
