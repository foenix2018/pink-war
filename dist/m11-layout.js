import {m11PlatformRailCollisions} from './m11-platform-rails-v209.js?v=209';
import {AEGIS_EAST,EAST_RAILS,EAST_PANELS,isM11ExtractionSpan,eastWalkSurface} from './m11-extraction-v208-spec.js?v=208';
import {CREST_APPROACH_RAILS} from './m11-crest-v202-spec.js';
import {helixQuaiCollisions} from './m11-quai-helix-v197.js?v=197';
import {mergeCampaignSquads} from './campaign-wave-rhythm.js';
import {automaticStage} from './campaign-zone-progression.js';
import {m11OpenRailCollision} from './m11-open-rails.js';
import {M11_RESCUE_BUILDINGS,civilBuildingColliders} from './rigid-civil-buildings.js';
import {m11OrdreDefenseBases} from './m11-ordre-defense-layout.js';
import {exposedRampCaps} from './m11-walkway-seams.js';
import {m11GantryCollisions} from './m11-dam-gantries.js';
import {m11FloorSurfaceAt,FLOOR_SURFACES,rampSurface} from './m11-floor-spec.js';
import {planMidChapter,chapterSpaceCollisions} from './mid-chapter-spaces.js';
import {railCollision,rampCollision,slabCollision} from './world-collision.js';
// Vesper West — V2 FPS metric layout, coordinates from the prototype.
export const LEVEL_ID='m11-la-traversee',PLAN={chapter:11,title:'La Traversée'};
export const START={x:-88,z:60,y:2,yaw:0};
export const ROUTE=[[-88,2,60],[-88,2,43],[-69,8,35],[-68,8,24],[-68,8,6],[-60,12,3.2],[-51,12,-12],[-39,12,-17],[-23,18,-19],[-23,18,-28],[-39,25,-28],[-33,25,-40],[-18,25,-43],[0,25,-43],[25,25,-43],[50,25,-43],[75,25,-43],[103,25,-40.5],[109,25,-40.5],[109,25,-43.4],[109,32,-56],[109,32,-63],[109,32,-65]];
// Nominal stair sizes use the full flight, never a new count per art tile.
export function m11FlightTreads(a,b){
 const run=Math.hypot(b[0]-a[0],b[2]-a[2]),rise=Math.abs(b[1]-a[1]);
 const count=Math.ceil(rise/.152);
 return run>0&&rise/run>.25&&run/count>=.25?count:0;
}
export const FLOORS=[
 ['helix',-89,53,2,48,36,'Sortie HELIX'],['civils',-72,17,8,44,35,'Zone civile'],['controle',-56,-12,12,38,29,'Poste de contrôle ORDRE'],['acces',-35,-40,25,24,22,'Accès au barrage'],['barrage',41,-45,25,128,23,'Barrage ORDRE'],['aegis',109,-70,32,28,28,'Extraction AEGIS']
].map(([id,x,z,height,w,d,label])=>({id,x,z,height,w,d,label,x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2}));
export const AREAS=FLOORS;
export const areaAt=(x,z)=>AREAS.find(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2)?.id||'passerelle';
// East face of the maintenance annex set back from the lower stair.
// The west face (-48.5) and the existing approach are unchanged; the same
// authored footprint feeds the façade and the collision body.
export const M11_STAIR_ANNEX=Object.freeze([-44.75,-24,12,7.5,5,6]);
export const BUILDINGS=[[-104,53,2,15,24,13],[-78,67,2,12,9,5],[-87,12,8,10,9,7],[-81,1,8,10,7,5],[-54,20,8,10,10,5],[-52,8,8,6,7,8],[-91,29,8,8,4,4],[-64,-14,12,12,13,9],M11_STAIR_ANNEX,[-43,-43,25,8,9,5],[50,-50,25,9,8,4]];
export const TOWERS=[[-110,62,2,10],[-68,62,2,10],[-72,-21,12,12],[-40,-3,12,10],[-48,-50,25,9],[70,-53,25,5],[92,-53,25,5]];
export const COVER=[[66,-51,25],[74,-38,25],[86,-50,25],[93,-38,25],[-82,48,2],[-95,42,2],[-74,19,8],[-61,24,8],[-46,-7,12],[-29,-38,25],[117,-64,32]];
export const RELAYS=[-8,11,30];
export const M11_SURVEILLANCE_LINK=Object.freeze({
 console:{x:-46.8,z:-4.98,standOff:1.04,yaw:0,mount:'surveillance'},
 beacon:{x:-40.15,z:-14.05,y:12},
 entry:{x:-51.65,y:12,z:-2.31}, inside:{x:-48.2,y:12,z:-2.31},
 turn:{x:-51.65,y:12,z:-7.65}
});
export function m11SurveillanceGuide(id,p,it){
 const {entry,inside,turn}=M11_SURVEILLANCE_LINK;
 if(Math.abs(p.elevation-12)>.6)return null;
 const inRoom=p.x>-50.25&&p.x<-43.22&&p.z>-5.49&&p.z<.87;
 const throughDoor=Math.abs(p.z-entry.z)<.88;
 if(id==='surveillance'){
  if(inRoom)return it;
  if(p.x>-51.32&&throughDoor)return inside;
  if(p.z<-5.1&&p.x>-50.75)return turn;
  return entry;
 }
 if(id==='barrage'){
  if(inRoom&&!throughDoor)return inside;
  if(inRoom||p.x>-51.45&&throughDoor)return entry;
  if(p.x<-51.43&&p.z>turn.z+.6)return turn;
 }
 return null;
}
const mountedControls=Object.freeze({
 surveillance:M11_SURVEILLANCE_LINK.console,
 ...Object.fromEntries(RELAYS.map((x,i)=>['relais-'+'abc'[i],{x,z:-49.19,yaw:0,standOff:2.17,mount:'relay'}])),
 vannes:{x:48.4,z:-39,yaw:Math.PI,standOff:1.14,mount:'valve'},
});
const operatorPoint=s=>({x:s.x+Math.sin(s.yaw)*s.standOff,z:s.z+Math.cos(s.yaw)*s.standOff});
export const DOORS=[],OPEN_FOR={};
const box=(kind,x,z,y,w,d,height)=>({kind,x,z,y,hx:w/2,hz:d/2,height,navPad:.45});
// Exposed ramp segments are shared with the render mesh and rail art.
function clearRailAt(x,y,z,routeIndex){
 return !ROUTE.slice(1).some((b,i)=>{
  if(i===routeIndex)return false;
  const a=ROUTE[i],dx=b[0]-a[0],dz=b[2]-a[2];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));
  const roadY=a[1]+(b[1]-a[1])*t;
  return roadY>y-.02-1.8&&roadY<y+1.65&&Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<(routeIndex===8?2.45:1);
 });
}
export const ROAD_SPANS=[],BRIDGE_RAILS=[],CREST_RAILS=[];
const roadSolids=[];
function safeDeckOutside(x,y,z,ignored){
 return FLOORS.some(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2&&Math.abs(f.height-y)<.27)||
  ROUTE.slice(1).some((b,i)=>{
   if(i===ignored)return false;
   const a=ROUTE[i],dx=b[0]-a[0],dz=b[2]-a[2],d=dx*dx+dz*dz;
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/d));
   return Math.abs(a[1]+(b[1]-a[1])*t-y)<.27&&Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<2.9;
  });
}
for(let i=1;i<ROUTE.length;i++){
 if(isM11ExtractionSpan(i))continue;
 const a=ROUTE[i-1],b=ROUTE[i],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 const pos=(t,s=0)=>[a[0]+dx*t+dz/len*s,a[1]+(b[1]-a[1])*t,a[2]+dz*t-dx/len*s];
 const visible=(x,y,z)=>!FLOORS.some(f=>x>f.x1+.012&&x<f.x2-.012&&z>f.z1+.012&&z<f.z2-.012&&y<=f.height+.035);
 const across=[-2.895,-1.45,0,1.45,2.895],steps=m11FlightTreads(a,b),n=steps||Math.ceil(len/1.1),railStarts=[null,null],laneStarts=Array(4).fill(null);
 let previous=null;
 for(let j=0;j<n;j++){
  const begin=j/n,end=(j+1)/n,mid=(begin+end)*.5;
  const lanes=[];let mask=0;
  for(let m=1;m<across.length;m++){
   const l=across[m-1],r=across[m];
   const side=(l+r)/2;
   if(visible(...pos(mid,side))){
    lanes.push([pos(begin,l),pos(begin,r),pos(end,l),pos(end,r)]);mask|=1<<(m-1);
    laneStarts[m-1]??=begin;
   }else if(laneStarts[m-1]!==null){
    roadSolids.push(rampCollision(pos(laneStarts[m-1],side),pos(begin,side),(r-l)/2,.20));laneStarts[m-1]=null;
   }
  }
  if(lanes.length){
   // Compact up to three metric treads into one batch section without
   // changing the cadence or stitching across a hidden lane.
   if(steps&&previous?.mask===mask&&previous.last===j-1&&previous.span.steps<3){
    for(const [k,lane] of lanes.entries())previous.span.lanes[k].splice(2,2,lane[2],lane[3]);
    previous.span.steps++;previous.last=j;
   }else{
    const span={index:i,lanes,steps:steps?1:0};ROAD_SPANS.push(span);previous={mask,last:j,span};
   }
  }else previous=null;
  for(const [edge,s] of [-2.9,2.9].entries()){
   const exposed=visible(...pos(mid,s))&&!safeDeckOutside(...pos(mid,s+Math.sign(s)*.27),i-1);
   if(exposed&&[begin,mid,end].every(t=>clearRailAt(...pos(t,s),i-1))){
    railStarts[edge]??=begin;
   }
   else if(railStarts[edge]!==null){BRIDGE_RAILS.push([pos(railStarts[edge],s),pos(begin,s)]);railStarts[edge]=null;}
  }
 }
 for(const [i,start] of laneStarts.entries())if(start!==null){
  const l=across[i],r=across[i+1],side=(l+r)/2;
  roadSolids.push(rampCollision(pos(start,side),pos(1,side),(r-l)/2,.20));
 }
 for(const [edge,s] of [-2.9,2.9].entries())if(railStarts[edge]!==null)BRIDGE_RAILS.push([pos(railStarts[edge],s),pos(1,s)]);
}
const {land:eastLanding,stair:eastFlight}=AEGIS_EAST;
ROAD_SPANS.push({index:18,lanes:[EAST_PANELS.landing],steps:0},
 {index:20,lanes:[EAST_PANELS.flight],steps:eastFlight.count});
BRIDGE_RAILS.push(...EAST_RAILS);
roadSolids.push(
 slabCollision((eastLanding.x1+eastLanding.x2)/2,(eastLanding.z1+eastLanding.z2)/2,eastLanding.y,(eastLanding.x2-eastLanding.x1)/2,(eastLanding.z2-eastLanding.z1)/2,.28),
 rampCollision([eastFlight.x,eastFlight.low,eastFlight.foot],[eastFlight.x,eastFlight.high,eastFlight.head],(eastFlight.right-eastFlight.left)/2,.28)
);
BRIDGE_RAILS.push([[-47,25,-29],[-43,25,-29]],[[-32,25,-29],[-23,25,-29]]);
for(const z of [-34,-56])for(let i=0;i<4;i++)CREST_RAILS.push([[-22+i*32,25,z],[10+i*32,25,z]]);
// Permanent fall protection on the perimeter of the AEGIS platform.
const pad=FLOORS.find(f=>f.id==='aegis');
const [west,east,back,front]=[pad.x1+.20,pad.x2-.20,pad.z1+.20,pad.z2-.20];
// The junction is wider than the surveyed 5.8 m ramp, including its diagonal approach.
export const AEGIS_RAIL_GAP=Object.freeze([106.10,111.90]);
export const AEGIS_RAILS=Object.freeze([
 [[west,pad.height,front],[AEGIS_RAIL_GAP[0],pad.height,front]],
 [[AEGIS_RAIL_GAP[1],pad.height,front],[east,pad.height,front]],
 [[east,pad.height,front],[east,pad.height,back]],
 [[east,pad.height,back],[west,pad.height,back]],
 [[west,pad.height,back],[west,pad.height,front]],
]);
export const WALKWAY_CAPS=exposedRampCaps(ROUTE,FLOORS).filter(cap=>cap.index<17||cap.index>21);
const decks=[
 ...FLOORS.map(f=>slabCollision(f.x,f.z,f.height,f.w/2,f.d/2,1.38)),
 ...roadSolids,
];
const baseBuildCollisions=()=>[...decks,...m11PlatformRailCollisions(),...m11GantryCollisions(),...civilBuildingColliders(M11_RESCUE_BUILDINGS),...BRIDGE_RAILS.map(([a,b])=>m11OpenRailCollision(a,b,'bridge')),...WALKWAY_CAPS.flatMap(({faces})=>faces.map(([,a,b])=>railCollision(a,b,1.12))),...[...CREST_RAILS,...CREST_APPROACH_RAILS,...AEGIS_RAILS].map(([a,b])=>m11OpenRailCollision(a,b,'crest')),...BUILDINGS.map(([x,z,y,w,d,h])=>box('building',x,z,y,w,d,h)),...TOWERS.map(([x,z,y,h])=>box('tower',x,z,y,3.7,3.7,h)),...COVER.map(([x,z,y])=>box('cover',x,z,y,2.6,.8,1.1)),...RELAYS.map(x=>box('relay',x,-51,25,6,6,7)),box('aegis-vtol',109,-71,32,4,7,3)];
export function walkSurfaces(x,z){
 const out=FLOORS.filter(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2).map(f=>({id:f.id,height:f.height,surface:FLOOR_SURFACES[m11FloorSurfaceAt(f,x)].sound}));
 const access=eastWalkSurface(x,z);if(access!==null)out.push({id:'aegis-east',height:access,surface:'metal'});
 for(let i=0;i<ROUTE.length-1;i++){if(isM11ExtractionSpan(i+1))continue;const [a,y,b]=ROUTE[i],[c,h,d]=ROUTE[i+1],dx=c-a,dz=d-b,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/l));if(Math.hypot(x-a-t*dx,z-b-t*dz)<=2.9)out.push({id:'route-'+i,height:y+(h-y)*t,surface:FLOOR_SURFACES[rampSurface(i+1)].sound});}
 return out;
}
export function createTraversal(){const height=(x,z,t=0,max=Infinity)=>walkSurfaces(x,z).reduce((a,s)=>s.height<=max+.011?Math.max(a,s.height):a,-65);return{routes:[],lifts:[],bounds:{min:-165,max:165},surfaces:walkSurfaces,height,routeForSurface:()=>null,maxMoveStep:.055,navigation:{edge:-164,size:165,surface:height}};}
const defs=[
 ['access',-88,45,2,'Quitter HELIX','Rejoins le point de regroupement AEGIS.'],
 ['civils',-68,17,8,'Sécuriser la zone civile','Repousse les patrouilles et ouvre le corridor d’évacuation.'],
 ['surveillance',-53,-10,12,'Couper la surveillance du barrage','Neutralise les patrouilles, puis utilise le terminal à l’intérieur du poste ORDRE.'],
 ['barrage',-27,-41,25,'Rejoindre la plateforme haute','La surveillance est coupée. Suis la balise verte et monte vers le relais A.'],
 ['relais-a',-8,-43,25,'Désactiver le relais A','Neutralise les unités, puis utilise la console.'],
 ['relais-b',11,-43,25,'Désactiver le relais B','Poursuis sur la crête.'],
 ['relais-c',30,-43,25,'Désactiver le relais C','Dernier relais avant les vannes.'],
 ['vannes',50,-43,25,'Ouvrir les vannes','Rétablis le passage du convoi.'],
 ['contre-attaque',81,-43,25,'Repousser la contre-attaque','Protège le corridor face aux unités lourdes.'],
 ['extraction',109,-64,32,'Rejoindre AEGIS','Suis la dernière rampe vers la navette.']
];
export const INTERACTIONS=defs.map(([id,x,z,y,label,hint],i)=>{
 const s=mountedControls[id];
 return {id,x,z,y,label,hint,radius:2.5,number:i+1,...(s?{...operatorPoint(s),radius:id==='surveillance'?.82:1.15}:null),...(id==='surveillance'?{zoneAnchor:{x,z,y}}:null)};
});
// Operator panels are on the shoulder; the established checkpoints and trigger centres stay clear.
const stationDetails={
 access:[-1.6,0,Math.PI/2,'LIAISON HELIX','liaison','aegis'],
 civils:[1.6,0,-Math.PI/2,'SECOURS CIVILS','liaison','aegis'],
 surveillance:[-1.6,0,Math.PI/2,'SURVEILLANCE','data','ordre'],
 barrage:[0,1.7,Math.PI,'ACCÈS CRÊTE','data','ordre'],
 'relais-a':[0,0,0,'RELAIS A','isolation','ordre'],
 'relais-b':[0,0,0,'RELAIS B','isolation','ordre'],
 'relais-c':[0,0,0,'RELAIS C','isolation','ordre'],
 vannes:[0,0,Math.PI,'VANNES','hydraulic','ordre'],
 'contre-attaque':[0,1.7,Math.PI,'DÉFENSE CRÊTE','data','aegis'],
 extraction:[1.6,0,-Math.PI/2,'EXTRACTION','liaison','aegis'],
};
export const OBJECTIVE_STATIONS=INTERACTIONS.map(({id,x,y,z})=>{
 const [dx,dz,yaw,label,kind,faction]=stationDetails[id];
 return Object.freeze({id,x:x+dx,y,z:z+dz,yaw,label,kind,faction,...mountedControls[id]});
});
const objectiveStationCollisions=OBJECTIVE_STATIONS.filter(s=>!automaticStage(11,s.id)).flatMap(({x,y,z,mount})=>mount==='relay'?[]:[box('objective-station',x,z,y,mount==='valve' ? .64:.84,mount==='valve' ? .64:.84,mount==='valve'?1.43:1.56)]);
export const STAGES=[...INTERACTIONS.map((p,i)=>({...p,checkpoint:i?(p.id==='barrage'?{x:-53,y:12,z:-10,yaw:0}:{...INTERACTIONS[i-1],yaw:0}):START})),{id:'fin',label:'Le corridor de Vesper est libéré',hint:'Retour à la planque.',checkpoint:INTERACTIONS.at(-1)}];
export const HOLDS={'relais-a':8,'relais-b':8,'relais-c':8,vannes:15,'contre-attaque':18,extraction:12};
export const SUPPLIES=[{kind:'heal',x:-91,z:49,y:2},{kind:'cell',x:-65,z:23,y:8},{kind:'heal',x:-52,z:-8,y:12},{kind:'cell',x:-31,z:-43,y:25},{kind:'heal',x:18,z:-46,y:25},{kind:'cell',x:54,z:-41,y:25},{kind:'heal',x:96,z:-43,y:25}];
const u=(form,x,z)=>({form,x,z});
export const ENCOUNTERS=mergeCampaignSquads({access:[u('stalker',-91,40),u('probe',-84,45)],civils:[u('stalker',-70,11),u('synth',-64,12),u('probe',-68,8)],surveillance:[u('seer',-48,-11),u('stalker',-53,-18),u('probe',-55,-5)],barrage:[u('stalker',-32,-44),u('synth',-22,-43)],'relais-a':[u('synth',-3,-40),u('probe',0,-43)],'relais-b':[u('stalker',15,-40),u('seer',19,-43)],'relais-c':[u('bulwark',35,-43),u('probe',37,-40)],vannes:[u('stalker',55,-40),u('synth',57,-43)],'contre-attaque':[u('bulwark',85,-43),u('brute',91,-43),u('probe',90,-40),u('stalker',77,-41)],extraction:[u('stalker',112,-60),u('probe',105,-61)]},[["relais-b","relais-a","relais-c"]]);
export const WALKTHROUGH=ROUTE.map(([x,y,z])=>({x,y,z}));
export function guideTarget(stage,p){const it=INTERACTIONS[stage];if(!it)return null;const local=m11SurveillanceGuide(it.id,p,it);if(local)return local;let nearest=0,best=Infinity;for(let i=0;i<ROUTE.length;i++){const [x,y,z]=ROUTE[i],d=Math.hypot(x-p.x,z-p.z,(y-p.elevation)*2);if(d<best){best=d;nearest=i;}}let target=0,dist=Infinity;for(let i=0;i<ROUTE.length;i++){const [x,y,z]=ROUTE[i],d=Math.hypot(x-it.x,z-it.z,(y-it.y)*2);if(d<dist){dist=d;target=i;}}if(Math.abs(target-nearest)<=1&&Math.abs(p.elevation-it.y)<.5)return it;const [x,y,z]=ROUTE[nearest+Math.sign(target-nearest)];return{x,y,z};}

let midSpacesCache=null;
export function midChapterSpaces(){if(!midSpacesCache){const t=createTraversal(),routes=ROUTE.flatMap((p,i,a)=>{if(!i)return[p];const q=a[i-1],n=Math.max(1,Math.ceil(Math.hypot(p[0]-q[0],p[2]-q[2])/1.5));return Array.from({length:n},(_,j)=>q.map((v,k)=>v+(p[k]-v)*(j+1)/n));});midSpacesCache=planMidChapter({chapter:11,areas:AREAS.map(p=>({...p,height:p.height??p.y??0})),base:baseBuildCollisions({open:DOORS.map(d=>d.id)}),interactions:INTERACTIONS,encounters:ENCOUNTERS,supplies:SUPPLIES,stages:STAGES,doors:DOORS.map(d=>({...d,fixed:d.fixed??(d.axis==='x'?d.z:d.x),centre:d.centre??(d.axis==='x'?d.x:d.z)})),heightAt:(x,z,y)=>t.height(x,z,0,y),specs:[["helix","control","HELIX / POSTE DE SORTIE"],["civils","medical","AEGIS / SECOURS CIVILS"],["controle","server","ORDRE / SURVEILLANCE"],["barrage","control","ORDRE / POSTE DE DÉFENSE"]],routes});}return midSpacesCache;}
export function buildCollisions(options={}){return [...baseBuildCollisions(options),...chapterSpaceCollisions(midChapterSpaces()),...objectiveStationCollisions,box('surveillance-beacon',M11_SURVEILLANCE_LINK.beacon.x,M11_SURVEILLANCE_LINK.beacon.z,12,.44,.44,1.05),...m11OrdreDefenseBases(),...helixQuaiCollisions()];}
