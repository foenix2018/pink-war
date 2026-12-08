// Coordinates of the opening and logistics sectors built in Blender; the remaining sectors have not been mapped.
// This module is for an isolated test entry, not the public campaign.
import * as Canon from './m03-layout.js';

const pin = (x,z,extra={}) => Object.freeze({x,z,...extra});
const locations = {
  ines: pin(-3.92,-19.4),
  alimentation: pin(-12.21,-15.67),
  dossier: pin(-14.85,-15.03),
  kit: pin(-18.54,-14.53),
  manifeste:pin(16.06,-15.72),
  verin:pin(26.68,-19.28),
  cellules:pin(34.15,-35.23)
};
const withLocation = (it, p) => Object.freeze({...it,x:p.x,z:p.z,y:0});
export const START = pin(-4.3,-1.2,{yaw:0});
export const AREAS = Object.freeze([
  Object.freeze({id:'atelier',label:'Atelier technique · convoi 02',x1:11.05,x2:31.17,z1:-25.16,z2:-13.65,roof:4.8}),
  Object.freeze({id:'depot',label:'Dépôt logistique du Directoire',x1:11.12,x2:39.22,z1:-37.91,z2:-26.28,roof:7.7}),
  Object.freeze({id:'annexe',label:'Annexe médicale · dispensaire du secteur 03', x1:-21.44,x2:-11.02,z1:-25.30,z2:-13.49,roof:3.05}),
  Object.freeze({id:'avenue',label:'Avenue des Secours · secteur 03',x1:-29,x2:29,z1:-70,z2:23})
]);
export const areaAt=(x,z)=>AREAS.find(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2)?.id||null;
const checkpoints = {
  arrivee: START,
  alimentation: pin(-9.30,-19.4,{yaw:Math.PI/2}),
  dossier: pin(-12.85,-16.10,{yaw:Math.PI}),
  kit: pin(-15.27,-19.4,{yaw:Math.PI/2}),
  atelier: pin(8.7,-19.4,{yaw:-Math.PI/2}),
  verin: pin(15.1,-19.4,{yaw:-Math.PI/2}),
  depot: pin(8.7,-32.1,{yaw:-Math.PI/2}),
  detenus: pin(34.15,-33.16,{yaw:Math.PI})
};
const hints={
  alimentation:'Coffret de réarmement à gauche en entrant dans l’annexe.',
  atelier:'Traverse l’avenue. Le pupitre du manifeste est à gauche dans l’atelier.',
  verin:'Le vérin est sur le banc de levage au fond de l’atelier.',
  depot:'Reviens sur l’avenue, remonte vers le viaduc et entre par le quai du dépôt.',
  detenus:'Suite du niveau en intégration : la cour de rétention.'
};
const STAGES=Object.freeze(Canon.STAGES.map(s=>!checkpoints[s.id]?s:Object.freeze({
  ...s,checkpoint:checkpoints[s.id],
  hint:hints[s.id]||s.hint
})));
const INTERACTIONS=Object.freeze(Canon.INTERACTIONS.filter(i=>locations[i.id]).map(i=>withLocation(i,locations[i.id])));
const sourceAnnexe=Canon.ENCOUNTERS.annexe;
const annexe=Object.freeze({...sourceAnnexe,
  portal: pin(-2,-30),
  units:Object.freeze(sourceAnnexe.units.map((unit,i)=>Object.freeze({...unit,x:-3+i%3*3,z:-26-Math.floor(i/3)*3})))
});
const remapEncounter=(name,pins)=>{
  const src=Canon.ENCOUNTERS[name];
  return Object.freeze({...src, ...(name==='depot2'?{portal:pin(10,-32.1)}:{}),
    units:Object.freeze(src.units.map((unit,i)=>Object.freeze({...unit,...pin(...pins[i%pins.length])})))});
};
const atelier=remapEncounter('atelier',[[22,-20.4],[24,-18.6],[29.5,-19.4],[21,-16.6]]);
const depot=remapEncounter('depot',[[23,-32.1],[28,-30.8],[34,-32.1],[29,-33.5],[19.5,-32.1]]);
const depot2=remapEncounter('depot2',[[9,-33.8],[8,-30.3],[7,-35.4]]);
export const reconstructionOpening = Object.freeze({
  ...Canon, START, AREAS, areaAt, STAGES, INTERACTIONS,
  VAN_PATH:Object.freeze(Canon.VAN_PATH.map((p,i)=>i===0?Object.freeze({...p,x:-5.9,z:-19.4}):i===1?Object.freeze({...p,x:-5.9,z:-28}):p)),
  ENCOUNTERS:Object.freeze({...Canon.ENCOUNTERS,annexe,atelier,depot,depot2}),
  m03RainCover:(x,z)=>Boolean(AREAS.find(a=>a.id===areaAt(x,z))?.roof),
  SUPPLIES:Object.freeze([]), CHECKPOINT_POSTS:Object.freeze([]), extraObstacles:()=>[]
});
