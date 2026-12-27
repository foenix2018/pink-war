import {authoredRound} from './authored-patrol.js';
import * as Canon from './m04-layout.js?v=janus-securite-v2';
export * from './m04-layout.js?v=janus-securite-v2';
const janusRound=authoredRound([[-19.43,52.39],[-16.73,52.39],[-16.73,55.49],[-19.43,55.49]],19);
export const ENCOUNTERS=Object.freeze({...Canon.ENCOUNTERS,rondesCour:Object.freeze({wave:4,units:Object.freeze([
 Object.freeze({form:'listener',x:-19.43,z:52.39,patrolRoute:janusRound})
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
const tube=(a,b,r)=>({a,b,r,surface:'metal'});
function coolantFeeder(side){
 const x=side*21.5,z=46,h=1.57,hz=6.6,r=h*.34,y=h-r-.06;
 const shotParts=[tube([x,y,z-hz],[x,y,z+hz],r)];
 for(const fraction of [-.83,-.35,.15,.68]){
  const Z=z+hz*fraction;
  shotParts.push(tube([x,y,Z-.084],[x,y,Z+.084],r+.056),
   prop('footing',x,Z,.86,.33,.28,{surface:'concrete'}));
  for(const s of [-1,1])shotParts.push(tube([x+s*1.72*.36,.25,Z],[x+s*r*.66,y-.4*r,Z],.089));
 }
 return prop('coolant-feeder',x,z,.86,hz,h,{shotParts});
}
function hangingDrone(){
 const x=-67,y=4.7,z=28,shotParts=[tube([x-1.82,y+.60,z],[x+1.81,y+.60,z],.41)];
 for(const side of [-1,1]){
  shotParts.push(tube([x-.84,y+.56,z+side*1.52],[x+.49,y+.56,z+side*1.52],.245));
  // Three progressively swept wing sections preserve the air beside the tail and nose.
  for(const [u,v,hx,hz] of [[-.02,.76,.83,.43],[-.47,1.56,.66,.42],[-1.10,2.18,.43,.27]]){
   shotParts.push(prop('wing',x+u,z+side*v,hx,hz,.15,{y:y+.49}));
  }
 }
 return prop('suspended-survey-drone',x,z,2.04,2.5,1.15,{y,shotParts});
}
// Collision follows the perimeter of the circular crane and leaves its centre open.
const crownSegments=Array.from({length:32},(_,i)=>{
 const a=(i+.5)*Math.PI/16,r=9.99;
 return prop('crown-deck',r*Math.sin(a),-64+r*Math.cos(a),r*Math.tan(Math.PI/32),.68,.54,
  {y:8.73,collisionYaw:a});
});
// Four roof bays protect the ring and its rear gantry. The opening above
// the breach is 18 x 26 metres and never intersects the active column.
export const CONTAINMENT_ROOF=Object.freeze([
 [-34.5,-69,25.5,26],[34.5,-69,25.5,26],[0,-47,9,4],[0,-86,9,9]
].map(([x,z,hx,hz])=>prop('containment-roof',x,z,hx,hz,.34,{y:18.28})));
// Coherent physical envelopes above the gate, not additional posts in its bay.
export const ANNULAR_HEAD=Object.freeze({
 z:Canon.DOORS.find(d=>d.id==='anneau').fixed, halfw:2,
 sill:4.515, cap:7.53, top:10, skinCentre:.312, skinHalf:.105, capHalf:.232
});
const annularHeadColliders=()=>{
 const H=ANNULAR_HEAD;
 return [...[-1,1].map(s=>prop('annular-head-skin',0,H.z+s*H.skinCentre,H.halfw,H.skinHalf,H.cap-H.sill,{y:H.sill})),
  prop('annular-head-cap',0,H.z,H.halfw,H.capHalf,H.top-H.cap,{y:H.cap,surface:'concrete'})];
};
export const QUAY_CASES=[[-19,83],[-21,79],[20.7,79],[21.4,89],[-21,91],[2.25,92.9],[.7,92.8],[-1.62,92.7],[-2.81,91.6],[13.2,91.2],[11.3,91.1]];
const add=[
 ...QUAY_CASES.map(([x,z])=>prop("sealed-case",x,z,.593,.414,.77)),
 ...annularHeadColliders(),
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
 ...[-1,1].map(coolantFeeder),hangingDrone(),...crownSegments,...CONTAINMENT_ROOF,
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
 return [...Canon.buildCollisions(options).filter(o=>!o.id?.startsWith('s4-') && !['forklift','batteries'].includes(o.kind)).map(o=>{
   if(o.kind==='rack')return {...o,height:5.35};
   // The scanner bodies sit inside the secondary partition, either side of the badge reader.
   if(o.kind==='scanner')return {...o,x:Math.sign(o.x)*2.99};
   return o;
  }),...add];
}
