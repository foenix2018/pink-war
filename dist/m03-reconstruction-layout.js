import {authoredRound} from './authored-patrol.js';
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
  cellules:pin(34.15,-35.23),cellule:pin(42.15,-14.49),
  relais:pin(12.80,-83.12,{y:3.402,radius:1.04}),balise:pin(13.45,-81.89,{y:3.402,radius:1.42}),
  transfo:pin(-22.25,-71.79),chaine:pin(-42.95,-83.35),barriere:pin(6.48,-76.73),
  treuil:pin(-15.47,-125.49),arrimage:pin(-2.16,-160.9),regulation:pin(6.22,-189.59,{y:1.034}),
  'doc-couvre-feu':pin(-8.66,-7.2),'doc-carnet':pin(-12.39,-15.08),
  'doc-atelier':pin(16.08,-15.7),'doc-ravel':pin(11.13,-80.73,{y:3.402}),
  'doc-stabilisation':pin(-12.91,-125.2)
};
const withLocation = (it, p) => Object.freeze({...it,x:p.x,z:p.z,y:p.y||0,radius:p.radius||(it.id.startsWith('doc-')?.85:it.radius)});
export const START = pin(-4.3,-1.2,{yaw:0});
export const AREAS = Object.freeze([
  Object.freeze({id:'echangeur',label:'Échangeur effondré',x1:-29,x2:22,z1:-155,z2:-111}),
  Object.freeze({id:'gare',label:'Gare de fret · train sanitaire 7',x1:-17,x2:12,z1:-224,z2:-155,roof:9.6}),
  Object.freeze({id:'retention',label:'Cour de rétention',x1:31.5,x2:55,z1:-25.2,z2:-13.55}),
  Object.freeze({id:'viaduc-ouest',label:'Poste électrique · viaduc',x1:-29,x2:-12.25,z1:-76.8,z2:-65.8}),
  Object.freeze({id:'usine',label:'Usine de reconditionnement',x1:-47,x2:-11.12,z1:-93.1,z2:-81,roof:8.4}),
  Object.freeze({id:'a3',label:'Relais A3',x1:8.77,x2:15.5,z1:-85,z2:-73.66}),
  Object.freeze({id:'voie-est',label:'Avenue au-delà du barrage',x1:-10.98,x2:10.98,z1:-111,z2:-85}),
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
  detenus: pin(32.80,-19.40,{yaw:-Math.PI/2}),
  escorte:pin(-3.1,-19.4,{yaw:0}),a3:pin(8.15,-72.6,{yaw:0}),
  balise:pin(11.45,-82.0,{yaw:-Math.PI/2,elevation:3.402}),
  transfo:pin(-11.60,-71.25,{yaw:Math.PI/2}),usine:pin(-9.0,-84.2,{yaw:Math.PI/2}),
  barriere:pin(5.2,-75.5,{yaw:0}),escorte2:pin(2.8,-73.8,{yaw:0}),
  echangeur:pin(-3.9,-119.3,{yaw:Math.PI/2}),gare:pin(2.8,-124.0,{yaw:0}),
  arrimage:pin(-2.0,-160.1,{yaw:0}),assaut:pin(-1.9,-165.0,{yaw:0}),
  regulation:pin(.40,-170.2,{yaw:0,elevation:.962}),fin:pin(5.3,-190.2,{yaw:-Math.PI/2,elevation:1.034})
};
const hints={
  alimentation:'Coffret de réarmement à gauche en entrant dans l’annexe.',
  atelier:'Traverse l’avenue. Le pupitre du manifeste est à gauche dans l’atelier.',
  verin:'Le vérin est sur le banc de levage au fond de l’atelier.',
  depot:'Reviens sur l’avenue, remonte vers le viaduc et entre par le quai du dépôt.',
  detenus:'Entre dans la cour par l’arrière de l’atelier. Neutralise les gardes, puis libère les soignants au pupitre.',
  escorte:'Reviens auprès d’Inès sur l’avenue. Escorte l’ambulance jusqu’au barrage.',
  a3:'Depuis le pied du barrage, monte par l’escalier à droite et consulte le relais.',
  balise:'Brouille le pylône depuis l’armoire sur le palier du relais.',
  transfo:'Reviens sous le viaduc et réarme le coffret du poste électrique.',
  usine:'Rejoins l’usine de l’autre côté du viaduc et coupe la production au pupitre.',
  barriere:'Pose le vérin sur le barrage pour lever les deux bras.',
  escorte2:'L’ambulance reprend la chaussée principale.',
  echangeur:'Accroche le câble sur la remorque, puis utilise le treuil de dépannage.',
  gare:'Suis l’ambulance sous la bretelle jusqu’à la gare de fret.',
  arrimage:'Déclenche l’arrimage depuis la voie d’accès et tiens 45 secondes.',
  regulation:'Monte par le plan incliné du quai central et lis le registre dans la cabine.'
};
const STAGES=Object.freeze(Canon.STAGES.map(s=>!checkpoints[s.id]?s:Object.freeze({
  ...s,checkpoint:checkpoints[s.id],
  hint:hints[s.id]||s.hint
})));
const INTERACTIONS=Object.freeze([...Canon.INTERACTIONS.filter(i=>locations[i.id]).map(i=>withLocation(i,locations[i.id])),
 Object.freeze({id:'accrochage',x:-6.15,z:-126.65,y:0,radius:1.55,label:'Accrocher le câble au point de traction'})
]);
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
const middleSpawns={
  detention:[[34.7,-19.4],[37.5,-17.7],[39.5,-21.6],[41.2,-19.4],[52.0,-19.4]],
  detention2:[[35.3,-19.4],[37,-17.5],[39.1,-21.4]],
  route1:[[3.9,-41],[-4.7,-43],[5.3,-44],[-1.2,-47]],
  route2:[[5,-60],[-4,-61],[6.8,-64],[-4.5,-65]],
  a3:[[3.4,-74],[-4.0,-75],[1.6,-71]],
  fracture:[[0.5,-86],[4.5,-81],[-4.5,-82],[-2,-86]],
  balise1:[[1.3,-80],[-3.4,-81],[5,-81]],
  balise2:[[-4.15,-81],[4.8,-87],[1.0,-86]],
  transfo:[[-14.5,-72.9],[-18.7,-71.45],[-19.5,-72.3],[-25.1,-70.25],[-15,-70]],
  transfo1:[[-14.5,-72],[-17,-70],[-18,-71.2]],
  transfo2:[[-17,-73.6],[-20.5,-71.1],[-16.5,-69.4]],
  usine:[[-16.5,-84.2],[-25,-83.3],[-30.5,-82.55],[-35,-84.15],[-41.5,-83],[-15.1,-86.1]],
  usine2:[[-14.5,-84.1],[-17,-84.2],[-21,-83.6]],
  barriere1:[[-2.2,-80],[-5.5,-82],[2.5,-81]],barriere2:[[4.5,-87],[-3,-84],[-5.7,-80]],
  voie:[[3.45,-92],[-4.1,-99],[2.3,-104],[-4.5,-108]],
  echangeur:[[3,-122],[-3.4,-121],[5.52,-116],[0.8,-130]],
  treuil1:[[-6.8,-121.9],[-1,-121.4],[2.4,-121.8]],
  treuil2:[[3,-134],[-2,-136],[1.2,-142]],
  gare:[[4,-153],[-8,-154.6],[3.3,-162],[-10,-160]],
  arrimage1:[[-10,-162],[-6,-156],[-7,-170]],
  arrimage2:[[0,-158],[-9,-167],[3.2,-172]],
  arrimage3:[[3,-176.3],[-10,-170],[4.2,-160],[1.5,-167]],
  assaut:[[3.2,-167.4],[-9,-167],[3.9,-159],[-7.8,-156],[-8,-176]]
};
const middleEncounters=Object.fromEntries(Object.entries(middleSpawns).map(([name,pins])=>{
  const e=remapEncounter(name,pins);return [name,e.portal?Object.freeze({...e,portal:pin(...pins[0])}):e];
}));
const depotRound=(form,points,range)=>Object.freeze({form,x:points[0][0],z:points[0][1],patrolRoute:authoredRound(points,range)});
const rondesDepot=Object.freeze({wave:3,units:Object.freeze([
 depotRound('stalker',[[21,-34],[24.5,-34],[24.5,-31.5],[21,-31.5]],15),
 depotRound('seer',[[32,-34],[35.5,-34],[35.5,-31.5],[32,-31.5]],18)
])});
const path=[pin(-5.9,-19.4),pin(-5.9,-28),pin(0,-73.2,{stop:'barriere'}),
  pin(0,-84.6),pin(0,-100),pin(0,-112),pin(0,-121.76,{stop:'remorque'}),pin(0,-142.9),pin(-5.35,-159.14,{stop:'quai'})];
const box=(x,z,hx,hz,y,height,kind)=>({x,z,hx,hz,y,height,kind,surface:'metal',blocksInteraction:true});
const doors=[box(43.06,-16.15,.095,.99,.13,2.2,'porte R-01'),box(43.06,-22.65,.095,.99,.13,2.2,'porte R-02')];
const trailer=box(-.63,-126.65,4.79,1.05,.08,2.93,'remorque du barrage');
const arms=box(0,-77.32,7.23,.11,1.04,.24,'barrage 03');
export const reconstructionOpening = Object.freeze({
  ...Canon, START, AREAS, areaAt, STAGES, INTERACTIONS,
  VAN_PATH:Object.freeze(path),VAN:Object.freeze({...Canon.VAN,halfLength:3.64,halfWidth:1.28,height:3.01}),ESCORT_TRIGGERS:Object.freeze({route1:-38,route2:-55,voie:-89,gare:-144}),
  ENCOUNTERS:Object.freeze({...Canon.ENCOUNTERS,annexe,atelier,depot,depot2,rondesDepot,...middleEncounters}),
  m03RainCover:(x,z)=>Boolean(AREAS.find(a=>a.id===areaAt(x,z))?.roof),
  SUPPLIES:Object.freeze([pin(-3.7,-48,{kind:'heal'}),pin(10.03,-81.0,{kind:'cell',y:3.402}),pin(-14.35,-71.0,{kind:'heal'}),pin(-18.15,-83.5,{kind:'cell'})]),
  MOVABLE:Object.freeze({cellule:true,barriere:true,remorque:true}),
  CHECKPOINT_POSTS:Object.freeze([]),extraObstacles:({open=[]}={})=>[...(!open.includes('cellule')?doors:[]),...(!open.includes('barriere')?[arms]:[]),...(!open.includes('remorque')?[trailer]:[])]
});

const targetIds={arrivee:'ines',alimentation:'alimentation',dossier:'dossier',kit:'kit',
  atelier:'manifeste',verin:'verin',depot:'cellules',detenus:'cellule',a3:'relais',
  balise:'balise',transfo:'transfo',usine:'chaine',barriere:'barriere',
  echangeur:'treuil',arrimage:'arrimage',regulation:'regulation'};
export function reconstructionTarget(mission,player){
  const key=mission.stageId;
  if(['escorte','escorte2','gare'].includes(key)){
    const v=mission.van,c=Math.cos(v.yaw),s=Math.sin(v.yaw);
    return {x:v.x+3.1*c,z:v.z-3.1*s,y:0,label:'Accompagner l’ambulance'};
  }
  if(key==='regulation'&&player.elevation<.9)
    return {x:.44,z:player.z>=-165.4&&Math.abs(player.x-.44)>1.1?-164.95:player.z>=-170.4?-169.75:-164.95,y:0,label:'Monter le plan incliné du quai central'};
  if(key==='echangeur'&&!mission.done.includes('accrochage'))return INTERACTIONS.find(i=>i.id==='accrochage');
  return INTERACTIONS.find(i=>i.id===targetIds[key])||null;
}
