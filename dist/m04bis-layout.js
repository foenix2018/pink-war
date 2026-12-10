import {authoredRound} from './authored-patrol.js';
import * as Canon from './m04-layout.js?v=janus-securite-v1';
export * from './m04-layout.js?v=janus-securite-v1';
const janusRound=authoredRound([[-20,51],[-16,51],[-16,56],[-20,56]],19);
export const ENCOUNTERS=Object.freeze({...Canon.ENCOUNTERS,rondesCour:Object.freeze({wave:4,units:Object.freeze([
 Object.freeze({form:'listener',x:-20,z:51,patrolRoute:janusRound})
])})});
export const LEVEL_ID='janus-4';
export const STAGES=Object.freeze(Canon.STAGES.map(stage=>stage.id==='journal'
 ?Object.freeze({...stage,checkpoint:Object.freeze({x:0,z:-75.42,yaw:0})})
 :stage));
export const START=Object.freeze({x:20,z:93,yaw:.99});
export const SEQUENCES=Object.freeze([
 ['quai','Quai du train sanitaire 7',[20.3,1.67,93.4],[-14,2.55,83.5]],
 ['sas','Sas d’inspection JANUS',[0,1.67,73],[0,2,61]],
 ['cour','Cour du réacteur et passerelle',[10,1.72,55],[0,4.1,-15]],
 ['hangar','Hangar et relais ouest',[-42,1.7,28],[-88,4,27]],
 ['atelier','Atelier serveur',[52,1.67,6],[52,1.78,26]],
 ['relais-est','Local du relais est',[82.6,1.67,28.6],[91.5,1.48,30.2]],
 ['maintenance','Passage nord de maintenance',[0,1.67,-30.5],[0,2,-44]],
 ['anneau','Anneau des trois stabilisateurs',[0,1.67,-43],[0,7,-66]],
 ['portique','Portique et gardien BS01',[19,7.67,-92],[0,8,-91]],
 ['archive','Archive hors réseau du protocole PINK',[2.2,1.67,-75.5],[0,1.36,-77.6]]
].map(([id,title,eye,target])=>Object.freeze({id,title,eye,target})));
const prop=(kind,x,z,hx,hz,height,extra={})=>({kind,x,z,hx,hz,height,y:0,surface:'metal',...extra});
const add=[
 // Side equipment stays out of the apron crossing and the 4m inspection threshold.
 prop('quay-med-trolley',14.75,81.04,.55,.72,1.12),prop('quay-med-trolley',-19.85,77.21,.55,.72,1.12),
 prop('quay-breakers',21.6,75.12,.78,.36,1.90),prop('quay-breakers',-16.5,75.00,.78,.36,1.90),
 ...[-1,1].map(s=>prop('sas-service-partition',s*3.72,68,.27,5.75,4.2,{surface:'concrete'})),
 ...[-1,1].flatMap(s=>[65.6,71.8].map(z=>prop('sas-frame-post',s*1.86,z,.235,.30,3.12))),
 ...[-1,1].flatMap(s=>[7.13,13.40,21.35].map(x=>prop('quay-canopy-post',s*x,78.25,.22,.24,4.8))),
 prop('janus-gantry-leg',-17,84,.42,.42,8.5),prop('janus-gantry-leg',20,84,.42,.42,8.5),
 // All ground equipment sits in service bays, clear of the north/south ramps and relay aisle.
 ...[-1,1].flatMap(s=>[prop('court-header-column',s*16.1,25.9,.52,.685,7.6),prop('court-apron-post',s*3.02,44.1,.16,.17,4.8)]),
 prop('court-pump-skid',16.81,46.84,1.36,1.32,1.84),
 prop('court-task-light',16.6,45.13,.165,.17,4.01),
 ...[-1,1].map(s=>prop('court-return-plumbing',s*17.47,25.89,.29,.69,7.14)),
 prop('court-isolation',-35.3,36.4,1.02,.52,1.94),prop('court-isolation',34.8,34.7,1.02,.52,1.94),
 prop('drone-service-bench',-48.4,23.1,.69,1.80,1.82),prop('drone-service-bench',-52.1,31.17,.69,1.80,1.82),
 prop('drone-service-bench',-83.0,31.8,.69,1.80,1.82),prop('shop-spool',-85.2,32.4,.62,.56,1.15),
 prop('shop-spool',-50.12,23.4,.59,.56,1.15),prop('shop-spool',-87.6,25.13,.55,.57,1.15),
 prop('court-pylon',-24,57,.8,.58,9.3),prop('court-pylon',24,57,.8,.58,9.3),
 prop('court-pylon',-27,-26,.8,.58,9.3),prop('court-pylon',27,-26,.8,.58,9.3),
 prop('north-coolant-main',1.50,-36.06,.512,5.51,1.53),
 ...[-33.12,-39.47].map(z=>prop('north-junction-box',-1.771,z,.204,.28,1.85)),
 ...[-1,1].flatMap(side=>[
  prop('ring-electrical-bay',side*9.52,-51.27,.81,.82,5.77),
  prop('ring-liquid-exchanger',side*13.9,-59.2,1.38,1.03,2.47),
  prop('ring-back-pier',side*13,-77.20,.85,.67,7.3),
  prop('ring-back-pier',side*21.35,-77.20,.85,.67,7.3)
 ]),
 ...[-93.85,-87.56].flatMap(z=>[-10.45,10.45].map(x=>prop('gantry-frame-post',x,z,.29,.26,4.92,{y:6}))),
 ...[-1,1].map(s=>prop('archive-back-panel',s*4.22,-79.2,1.06,.22,3.8,{surface:'concrete'})),
 prop('archive-seat',-1.78,-75.99,.53,.53,1.34),
 prop('archive-spares',3.65,-78.30,.59,.42,1.93),
 prop('archive-support',-5.5,-81,.18,.22,5),prop('archive-support',5.5,-81,.18,.22,5),
 prop('archive-vault',0,-79.2,2.65,.36,2.8),prop('archive-power',-3.85,-77,.65,.6,1.85),
 ...[[50.14,1],[53.86,-1]].flatMap(([x,facing])=>[15,43].map(z=>prop('server-aisle',x,z,.56,6.20,3.02,{facing}))),
 prop('server-workstation',50.16,6.48,.65,1.12,1.77),prop('server-workstation',60,5.15,.62,.75,1.77),
 prop('relay-transformer',86.3,36.8,1.22,1.48,2.35),
 prop('rear-wall',0,-95.7,60,.23,13.4,{surface:'concrete'}),
 prop('edge-rail',26,-90.9,6,.10,1.01,{y:5.9,traversalFloor:true})
];
// The mission keeps documented landmarks, gates, and reach distances. The art starts from
// an empty scene and is not an import or a layer of the original environment.
export function buildCollisions(options={}){
 return [...Canon.buildCollisions(options).filter(o=>!o.id?.startsWith('s4-') && !['forklift','batteries'].includes(o.kind)).map(o=>o.kind==='rack'?{...o,height:5.35}:o),...add];
}
