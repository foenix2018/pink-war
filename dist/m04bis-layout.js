import * as Canon from './m04-layout.js?v=janus-securite-v1';
export * from './m04-layout.js?v=janus-securite-v1';
export const LEVEL_ID='janus-4bis';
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
 prop('janus-gantry-leg',-17,84,.42,.42,8.5),prop('janus-gantry-leg',20,84,.42,.42,8.5),
 prop('court-pylon',-24,57,.8,.58,9.3),prop('court-pylon',24,57,.8,.58,9.3),
 prop('court-pylon',-27,-26,.8,.58,9.3),prop('court-pylon',27,-26,.8,.58,9.3),
 prop('archive-support',-5.5,-81,.18,.22,5),prop('archive-support',5.5,-81,.18,.22,5),
 prop('archive-vault',0,-79.2,2.65,.36,2.8),prop('archive-power',-3.85,-77,.65,.6,1.85),
 prop('relay-transformer',86.3,34.8,1.22,1.48,2.35),
 prop('rear-wall',0,-95.7,60,.23,13.4,{surface:'concrete'}),
 prop('edge-rail',26,-90.9,6,.10,1.01,{y:5.9,traversalFloor:true})
];
// The mission keeps documented landmarks, gates, and reach distances. The art starts from
// an empty scene and is not an import or a layer of the original environment.
export function buildCollisions(options={}){
 return [...Canon.buildCollisions(options).filter(o=>!o.id?.startsWith('s4-') && !['forklift','batteries'].includes(o.kind)).map(o=>o.kind==='rack'?{...o,height:5.35}:o),...add];
}
