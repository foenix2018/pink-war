import {mergeCampaignSquads} from './campaign-wave-rhythm.js';
import {m12CivilVanColliders} from './m12-civil-vans-plan.js';
import {m12WreckColliders} from './m12-breach-wrecks-plan.js';
import {m12InfirmaryColliders} from './m12-infirmary-plan.js';
import {m12ShuttleColliders} from './m12-evac-shuttle-plan.js';
import {domeFrameColliders} from './m12-dome-frame-plan.js';
import {automaticStage} from './campaign-zone-progression.js';
import {m12AnnexCotShots} from './m12-shelter-furniture.js';
import {m12AnnexTableCollisions} from './m12-annex-tables.js';
import {m12OpenRailCollision} from './m12-open-rails.js';
import {m12Rec02Base} from './m12-rec02-site.js';
import {refugeShellColliders} from './m12-refuge-shell-plan.js';
import {RESONANCE_BAYS,bayPoint,bayCollisionSpec} from './m12-resonance-bays.js?v=238';
import {M12_FLOOR_BY_AREA,M12_FLOOR_METRIC} from './m12-floor-spec.js';
import {planMidChapter,chapterSpaceCollisions} from './mid-chapter-spaces.js';
import {rampCollision,slabCollision} from './world-collision.js';
// M12 — La nuit d'ORDRE. Metres. AEGIS refuge: 10 sectors, 12 actions.
export const LEVEL_ID='m12-la-nuit-d-ordre',PLAN={chapter:12,title:'La nuit d’ORDRE'};
export const START={x:-103,z:76,y:4,yaw:0};
export const ROUTE=[[-103,4,76],[-103,4,54],[-93,4,43],[-74,4,39],[-62,4,26],[-75,4,16],[-91,4,16],[-102,4,16],[-108,4,4],[-108,7,-6],[-108,10,-13],[-99,10,-23],[-84,10,-25],[-71,10,-25],[-61,5,-31],[-51,0,-36],[-38,0,-36],[-27,0,-36],[-18,4,-49],[-18,9,-64],[-5,14,-70],[0,16,-62],[5,16,-54],[5,16,-40],[23,16,-40],[42,16,-40],[56,16,-39],[61,16,-36],[66,14,-32],[79,12,-27],[89,12,-27],[89,12,-16],[89,10,-10],[89,6,7],[79,4,21],[79,4,34],[95,4,42],[115,4,49],[128,4,49]];
export const FLOORS=[
 ['entree',-103,57,4,24,44,'01 · Entrée du refuge'],
 ['civils',-76,32,4,54,31,'02 · Zone civile'],
 ['generateurs',-91,10,4,36,20,'03 · Générateurs'],
 ['breche',-93,-25,10,44,24,'04 · Brèche Est'],
 ['noyau',-40,-36,0,32,22,'05 · Noyau de contrôle'],
 ['resonance',5,-44,16,36,36,'06 · Dôme de Résonance'],
 ['assaut',42,-40,16,38,32,'07 · Cour de défense'],
 ['relais',85,-28,12,27,24,'08 · Relais ORDRE'],
 ['civils-extraction',93,30,4,50,32,'09 · Embarquement'],
 ['evacuation',118,49,4,33,25,'10 · Évacuation finale']
].map(([id,x,z,height,w,d,label])=>({id,x,z,height,w,d,label,x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2}));
export const DOME_EMITTERS=[[.7,-47.6],[9.3,-47.6],[.7,-41.7],[9.3,-41.7]];
export const AREAS=FLOORS;export const areaAt=(x,z)=>AREAS.find(a=>x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2)?.id||'passerelle';
export const BUILDINGS=[[-112,53,4,5,14,8],[-87,29,4,9,7,6],[-66,43,4,10,7,5],[-55,34,4,6,9,7],[-98,4,4,6,7,6],[-78,-32,10,10,9,9],[-104,-32,10,8,8,8],[-35,-44,0,8,4,6],[33,-51,16,10,7,5],[52,-50,16,9,7,7],[95,-35,12,6,5,7],[70,30,4,6,8,6],[102,25,4,7,6,6],[121,41,4,8,6,5]];
// Preserve the facility index used by the existing sign plan. The first
// body is now replaced by the walk-through room from refugeShellColliders.
export const LOCKED_BUILDINGS=BUILDINGS.slice(1);
export const TOWERS=[[-113,69,4,8],[-94,70,4,8],[-101,30,4,7],[-111,-25,10,8],[-74,-18,10,7],[24,-58,16,9],[55,-52,16,9],[96,-21,12,8],[105,39,4,6],[129,42,4,7]];
export const COVER=[[-96,37,4],[-79,45,4],[-59,35,4],[-84,4,4],[-101,0,4],[-97,-31,10],[-86,-19,10],[-75,-31,10],[-48,-40,0],[-30,-43,0],[15,-51,16],[23,-32,16],[35,-32,16],[48,-48,16],[54,-32,16],[80,-34,12],[96,-30,12],[83,25,4],[97,32,4],[110,55,4],[123,55,4]];
export const GENERATORS=[[-102,8],[-91,8],[-75,8]];
export const GENERATOR_CONTROLS=Object.freeze(Object.fromEntries([...GENERATORS].reverse().map(([x,z],i)=>['gen-'+'abc'[i],Object.freeze({x:x+.63,y:4,z:z+1.91,yaw:0,mount:'machine',face:{x:x+.63,z:z+3.03}})])));export const DOORS=[],OPEN_FOR={};
const box=(kind,x,z,y,w,d,height)=>({kind,x,z,y,hx:w/2,hz:d/2,height,navPad:.45});
export const floorAt=(x,z)=>FLOORS.filter(f=>x>=f.x1-.001&&x<=f.x2+.001&&z>=f.z1-.001&&z<=f.z2+.001).reduce((m,f)=>Math.max(m,f.height),-100);
export const nearRoute=(x,z,y,pad=4)=>ROUTE.some((a,i)=>{
 const b=ROUTE[i+1];if(!b)return false;
 const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));
 return Math.abs(a[1]+(b[1]-a[1])*t-y)<2.2&&Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)<pad;
});
export function routeEdge(i){
 const a=ROUTE[Math.max(0,i-1)],p=ROUTE[i],b=ROUTE[Math.min(ROUTE.length-1,i+1)];
 function normal(a,b){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;return [dz/l,-dx/l];}
 let n1=normal(a,p),n2=normal(p,b);
 if(i===0)n1=n2;if(i===ROUTE.length-1)n2=n1;
 let mx=n1[0]+n2[0],mz=n1[1]+n2[1],m=Math.hypot(mx,mz)||1;mx/=m;mz/=m;
 const k=Math.min(4.4,3.2/Math.max(.55,mx*n2[0]+mz*n2[1]));
 return [mx*k,mz*k];
}
// One strip per half-road; the centerline is an actual edge so its authored
// grades stay unchanged. Both the renderer and movement use these triangles.
export const ROAD_DECKS=Object.freeze(ROUTE.slice(1).map((b,i)=>{
 const a=ROUTE[i],edgeA=routeEdge(i),edgeB=routeEdge(i+1);
 const edge=(p,e,side)=>[p[0]+e[0]*side,p[1],p[2]+e[1]*side];
 const ap=edge(a,edgeA,1),bp=edge(b,edgeB,1),am=edge(a,edgeA,-1),bm=edge(b,edgeB,-1);
 const panels=[[ap,bp,a,b],[a,b,am,bm]];
 return {a,b,panels,edges:[[ap,bp],[am,bm]]};
}));
function plane([a,b,c]){
 const xmin=Math.min(a[0],b[0],c[0]),xmax=Math.max(a[0],b[0],c[0]),zmin=Math.min(a[2],b[2],c[2]),zmax=Math.max(a[2],b[2],c[2]);
 const bx=b[0]-a[0],bz=b[2]-a[2],cx=c[0]-a[0],cz=c[2]-a[2],det=bx*cz-bz*cx;
 return {xmin,xmax,zmin,zmax,at(x,z){
  const u=((x-a[0])*cz-(z-a[2])*cx)/det,v=(bx*(z-a[2])-bz*(x-a[0]))/det;
  return u>=-1e-8&&v>=-1e-8&&u+v<=1.00000001?a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]):null;
 }};
}
const roadPlanes=ROAD_DECKS.map(({panels})=>{
 const planes=panels.flatMap(([a,b,c,d])=>[plane([a,b,c]),plane([c,b,d])]);
 const bound=key=>(key.endsWith('min')?Math.min:Math.max)(...planes.map(p=>p[key]));
 return {planes,xmin:bound('xmin'),xmax:bound('xmax'),zmin:bound('zmin'),zmax:bound('zmax')};
});
const inside=(s,x,z)=>x>=s.xmin-1e-7&&x<=s.xmax+1e-7&&z>=s.zmin-1e-7&&z<=s.zmax+1e-7;
export const EXPOSED_EDGES=FLOORS.flatMap(f=>{
 const y=f.height,out=[];
 for(const [a,b,nx,nz] of [[[f.x1,y,f.z1],[f.x2,y,f.z1],0,-1],[[f.x1,y,f.z2],[f.x2,y,f.z2],0,1],[[f.x1,y,f.z1],[f.x1,y,f.z2],-1,0],[[f.x2,y,f.z1],[f.x2,y,f.z2],1,0]]){
  const len=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(len/3.5);
  for(let i=0;i<n;i++){
   const p=a.map((v,j)=>v+(b[j]-v)*i/n),q=a.map((v,j)=>v+(b[j]-v)*(i+1)/n),x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;
   if(floorAt(x+nx*.3,z+nz*.3)>=y-.1)continue;
   out.push({p,q,x,y,z,nx,nz,span:len/n,railed:!nearRoute(x,z,y,4.5),buttress:i%2===0});
  }
 }
 return out;
});
export const ROAD_RAILS=ROUTE.slice(1).flatMap((b,i)=>{
 const a=ROUTE[i],ea=routeEdge(i),eb=routeEdge(i+1),out=[];
 for(const side of [-1,1]){
  const p=[a[0]+ea[0]*side,a[1],a[2]+ea[1]*side],q=[b[0]+eb[0]*side,b[1],b[2]+eb[1]*side];
  if(floorAt((p[0]+q[0])/2,(p[2]+q[2])/2)<(p[1]+q[1])/2-.16)out.push([p,q]);
 }
 return out;
});
export const CORE_WALLS=[-45.5,-26.5].map(z=>box('paroi du noyau',-40,z,0,30,.25,4.8));
export const CORE_ROOF=slabCollision(-40,-36,5.10,13.5,9,.50);
export const CORE_RACKS=Array.from({length:8},(_,i)=>box('baie du noyau',-50+i*3,-42.8,0,1.7,.9,2.4));
export const RESONANCE_BAY_COLLIDERS=RESONANCE_BAYS.flatMap(b=>bayCollisionSpec(b,{optique238:true}).map(c=>{
 const [x,y,z]=bayPoint(b,c.u,c.bottom,c.v);
 return box(b.id+' · '+c.id,x,z,y,c.d,c.w,c.h);
}));
const physicalTerrain=[
 ...FLOORS.map(f=>slabCollision(f.x,f.z,f.height,f.w/2,f.d/2,1.24)),
 ...ROUTE.slice(1).map((b,i)=>({...rampCollision(ROUTE[i],b,3.2,.14),traversalFloor:true})),
 ...EXPOSED_EDGES.filter(o=>o.railed).map(({p,q})=>m12OpenRailCollision(p,q)),
 ...ROAD_RAILS.map(([p,q])=>m12OpenRailCollision(p,q,{road:true})),
 ...CORE_WALLS,CORE_ROOF,...CORE_RACKS,...RESONANCE_BAY_COLLIDERS,
];
const baseBuildCollisions=()=>[...physicalTerrain,...refugeShellColliders(),...m12InfirmaryColliders(),...m12WreckColliders(),...LOCKED_BUILDINGS.map(([x,z,y,w,d,h])=>box('building',x,z,y,w,d,h)),...TOWERS.map(([x,z,y,h])=>box('tower',x,z,y,2.6,2.6,h)),...COVER.map(([x,z,y])=>box('cover',x,z,y,2.4,.65,1.12)),...GENERATORS.map(([x,z])=>box('generator',x,z,4,3.5,3.5,4.1)),box('relay',87,-35,12,4.92,3.98,4.18),box('relay-mount',87,-35.38,16.18,2.02,2.02,1.47),...m12ShuttleColliders()];
export function walkSurfaces(x,z){
 const out=FLOORS.filter(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2).map(f=>({id:f.id,height:f.height,surface:M12_FLOOR_METRIC[M12_FLOOR_BY_AREA[f.id]].sound}));
 for(const [i,s] of roadPlanes.entries()){
  if(!inside(s,x,z))continue;
  for(const p of s.planes){
   if(!inside(p,x,z))continue;
   const h=p.at(x,z);if(h!==null&&Number.isFinite(h)&&!out.some(v=>v.id==='route-'+i&&Math.abs(v.height-h)<1e-7))
    out.push({id:'route-'+i,height:h,surface:'metal'});
  }
 }
 return out;
}
export function createTraversal(){const height=(x,z,t=0,max=Infinity)=>walkSurfaces(x,z).reduce((a,s)=>s.height<=max+.011?Math.max(a,s.height):a,-65);return{routes:[],lifts:[],bounds:{min:-170,max:170},surfaces:walkSurfaces,height,routeForSurface:()=>null,maxMoveStep:.055,navigation:{edge:-169,size:170,surface:height}};}
const defs=[
 ['access',-103,54,4,'Rejoindre le refuge AEGIS','Accès d’urgence.'],
 ['civils',-74,39,4,'Sécuriser la zone civile','Protéger les survivants et l’infirmerie.'],
 ['gen-a',-75,16,4,'Rétablir le générateur A','Réactiver le premier circuit de défense.'],
 ['gen-b',-91,16,4,'Rétablir le générateur B','Réalimenter le deuxième circuit.'],
 ['gen-c',-102,16,4,'Rétablir le générateur C','Rétablir les défenses AEGIS.'],
 ['breche',-84,-25,10,'Contenir la brèche Est','Repousser les vagues d’ORDRE.'],
 ['noyau',-38,-36,0,'Accéder au noyau de contrôle','Descendre jusqu’au cœur des systèmes.'],
 ['resonance',5,-40,16,'Séquence de Résonance','GAB-1 et CAR-14 : synchronisation.'],
 ['assaut',42,-40,16,'Résister à l’assaut majeur','Briser l’encerclement des unités lourdes.'],
 ['relais',89,-27,12,'Neutraliser le relais ORDRE','Couper la coordination ennemie.'],
 ['extraction',79,34,4,'Extraction des civils','Regrouper les survivants auprès d’AEGIS.'],
 ['evacuation',128,49,4,'Évacuation finale','Départ du refuge.']
];
export const INTERACTIONS=defs.map(([id,x,z,y,label,hint],i)=>{
 const control=GENERATOR_CONTROLS[id];
 return {id,x:control?.face.x??x,z:control?.face.z??z,y,label,hint,radius:control?1.1:2.8,number:i+1};
});
const stationOffset={
 access:[-1.6,0],civils:[0,-1.7],
 breche:[0,-1.7],noyau:[0,1.7],resonance:[-1.6,0],assaut:[0,1.7],relais:[0,-1.7],extraction:[-1.6,0],evacuation:[0,1.7],
};
export const OBJECTIVE_STATIONS=INTERACTIONS.map(it=>{
 const mounted=GENERATOR_CONTROLS[it.id];if(mounted)return {...it,...mounted};
 const [dx,dz]=stationOffset[it.id];return {...it,x:it.x+dx,z:it.z+dz,yaw:Math.atan2(-dx,-dz)};
});
const stationColliders=OBJECTIVE_STATIONS.filter(s=>!automaticStage(12,s.id)).map(s=>s.mount?{...box('commande de générateur',s.x,s.z,s.y+.89,.59,.56,.63),navPad:.08}:box('console de mission',s.x,s.z,s.y,.68,.68,1.75));
export const STAGES=[...INTERACTIONS.map((p,i)=>({...p,checkpoint:i?{...INTERACTIONS[i-1],yaw:0}:START})),{id:'fin',label:'AEGIS a évacué les survivants',hint:'Retour à la planque.',checkpoint:INTERACTIONS.at(-1)}];
export const HOLDS={'gen-a':5,'gen-b':5,'gen-c':6,breche:12,noyau:6,resonance:9,assaut:15,relais:8,extraction:10,evacuation:10};
export const SUPPLIES=[{kind:'heal',x:-100,z:52,y:4},{kind:'cell',x:-79,z:35,y:4},{kind:'heal',x:-93,z:13,y:4},{kind:'cell',x:-82,z:-25,y:10},{kind:'heal',x:-45,z:-36,y:0},{kind:'cell',x:10,z:-42,y:16},{kind:'heal',x:39,z:-44,y:16},{kind:'cell',x:86,z:-26,y:12},{kind:'heal',x:82,z:34,y:4}];
const u=(form,x,z)=>({form,x,z});
export const ENCOUNTERS=mergeCampaignSquads({access:[u('stalker',-100,50),u('probe',-99,55)],civils:[u('stalker',-69,35),u('synth',-78,33),u('probe',-73,44)],'gen-a':[u('synth',-76,13),u('probe',-79,17)],'gen-b':[u('stalker',-87,11),u('seer',-94,17)],'gen-c':[u('stalker',-97,12),u('probe',-103,19)],breche:[u('synth',-92,-23),u('stalker',-88,-26),u('bulwark',-79,-25),u('probe',-89,-21),u('stalker',-93,-22),u('synth',-87,-27)],noyau:[],resonance:[],assaut:[u('bulwark',36,-40),u('brute',48,-41),u('stalker',43,-35),u('seer',50,-36),u('probe',39,-37),u('stalker',35,-36),u('probe',48,-36)],relais:[u('synth',85,-24),u('seer',91,-26),u('probe',83,-28)],extraction:[u('stalker',83,38),u('synth',91,31),u('probe',86,34)],evacuation:[u('bulwark',119,47),u('stalker',124,51),u('probe',127,46)]},[["gen-a","gen-b","gen-c"]]);
export const WALKTHROUGH=ROUTE.map(([x,y,z])=>({x,y,z}));
export function guideTarget(stage,p){const it=INTERACTIONS[stage];if(!it)return null;let nearest=0,best=Infinity;for(let i=0;i<ROUTE.length;i++){const [x,y,z]=ROUTE[i],d=Math.hypot(x-p.x,z-p.z,(y-p.elevation)*2);if(d<best){best=d;nearest=i;}}let target=0,dist=Infinity;for(let i=0;i<ROUTE.length;i++){const [x,y,z]=ROUTE[i],d=Math.hypot(x-it.x,z-it.z,(y-it.y)*2);if(d<dist){dist=d;target=i;}}if(Math.abs(target-nearest)<=1&&Math.abs(p.elevation-it.y)<.5)return it;const [x,y,z]=ROUTE[nearest+Math.sign(target-nearest)];return{x,y,z};}

let midSpacesCache=null;
export function midChapterSpaces(){if(!midSpacesCache){const t=createTraversal(),routes=ROUTE.flatMap((p,i,a)=>{if(!i)return[p];const q=a[i-1],n=Math.max(1,Math.ceil(Math.hypot(p[0]-q[0],p[2]-q[2])/1.5));return Array.from({length:n},(_,j)=>q.map((v,k)=>v+(p[k]-v)*(j+1)/n));});midSpacesCache=planMidChapter({chapter:12,areas:AREAS.map(p=>({...p,height:p.height??p.y??0})),base:baseBuildCollisions({open:DOORS.map(d=>d.id)}),interactions:INTERACTIONS,encounters:ENCOUNTERS,supplies:SUPPLIES,stages:STAGES,doors:DOORS.map(d=>({...d,fixed:d.fixed??(d.axis==='x'?d.z:d.x),centre:d.centre??(d.axis==='x'?d.x:d.z)})),heightAt:(x,z,y)=>t.height(x,z,0,y),specs:[["civils","medical","AEGIS / INFIRMERIE"],["generateurs","bench","AEGIS / MAINTENANCE",{offsets:[[1,-1],[-1,-1]],compactSizes:[[3.9,3.8],[3.6,3.5],[3.4,3.2]],positions:[.97,.91,.80,.71,.56,.45,.26,.12]}],["assaut","control","AEGIS / POSTE DE DÉFENSE"],["civils-extraction","control","AEGIS / EMBARQUEMENT"]],routes});}return midSpacesCache;}
export function buildCollisions(options={}){const plan=midChapterSpaces();return [...baseBuildCollisions(options),...(options.civilVans===false?[]:m12CivilVanColliders()),...m12AnnexCotShots(plan,m12AnnexTableCollisions(plan,chapterSpaceCollisions(plan))),...stationColliders,...domeFrameColliders(nearRoute),m12Rec02Base(),...DOME_EMITTERS.map(([x,z])=>box('émetteur de résonance',x,z,16,.84,.84,.52))];}

export const M12_RAIN_ROOFS=Object.freeze([CORE_ROOF,...refugeShellColliders(),...RESONANCE_BAY_COLLIDERS,
 ...midChapterSpaces().walls.filter(w=>w.kind==='ceiling').map(w=>box('service-room-roof',w.x,w.z,w.y,w.w,w.d,w.h))
].filter(r=>r.hx>.7&&r.hz>.65&&r.height<1.6));
