// Canonical chapter rules and dialogue stay shared; the inspection art supplies its actual geometry.
import * as Original from './m18-layout.js';
import * as Geo from './m18bis-layout.js';
import {automaticStage} from './campaign-zone-progression.js';
import {LOCAL_ROUND_GROUP} from './campaign-local-patrols.js';
import {authoredRound} from './authored-patrol.js';

export const LEVEL_ID='m18bis-helix';
export const CHECKPOINT_NAMESPACE='pink-wars-preview-m18bis-checkpoint-v1-';
export const HOLDS=Original.HOLDS;
const xyz=(x,z)=>({x,z,y:groundSample(x,z)});
export const START={...xyz(Geo.ARRIVAL.x,Geo.ARRIVAL.z),yaw:.27};
export const EXTRACTION={front:-223.41,back:-229.84,width:4.85,arrival:-227.05};
const points=[
 [1.40,-7.2],[4.68,-13.04],
 [7.80,-36.6],[7.45,-42.08],
 [9.65,-57.7],[13.97,-64.58],
 [6.36,-84.28],[6.36,-85.91],
 [10.45,-105.1],[9.8,-108.9],[8.95,-113.5],
 [10.4,-123.9],[10.1,-124.9],
 [6.68,-148.75],[1.55,-153.28],[13,-158.3],
 [6.68,-175.2],[8.15,-179.33],[7.15,-184.8],
 [14.12,-212.25],[9.62,EXTRACTION.arrival],
];
export const INTERACTIONS=Original.INTERACTIONS.map((p,i)=>{
 const [x,z]=points[i],face=xyz(x,z),normal=p.id==='s0-1'?Math.PI:p.id==='s3-0'||p.id==='s3-1'?Math.PI*.5:0;
 const spot=automaticStage(18,p.id)?face:xyz(x-Math.sin(normal)*.86,z-Math.cos(normal)*.86);
 return {...p,...spot,face,yaw:normal,zoneAnchor:face};
});
export const STAGES=[...INTERACTIONS.map((v,i)=>({...v,checkpoint:i?{...INTERACTIONS[i-1].face,yaw:0}:START})),
 {id:'fin',label:'Mission accomplie',checkpoint:{...INTERACTIONS.at(-1).face,yaw:0}}];
export const EXPLORATION_LOGS=Original.EXPLORATION_LOGS.map((p,i)=>({...p,...xyz(...[[-3.72,-15.58],[13.95,-73.30],[15.18,-99.04],[17.22,-123.05]][i]),dx:0,dz:0}));
export const terminalPosition=p=>({x:p.x,z:p.z});
export const SUPPLIES=Original.SUPPLIES.map((p,i)=>({...p,...xyz(...[[-3.4,-14.7],[14.12,-73.1],[14.83,-99.0],[17.28,-123.47],[2.05,-10.07],[11.52,-61.36],[10.03,-106.5],[11.87,-127.6],[8.83,-151.06],[10.61,-214.48]][i])}));
export function groundSample(x,z){
 const c=Geo.CORE_ACCESS;
 return z<c.zBack&&z>=EXTRACTION.back&&Math.abs(x-c.x)<=EXTRACTION.width*.5?c.stairs.rise:Geo.arrivalGroundAt(x,z);
}
export function canActivate(stage,player){return stage.id!=='extract'||(player.z<-225.06&&Math.abs(player.x-Geo.CORE_ACCESS.x)<1.86);}


const roomLayout=[
 ['helix',6,-34.9],['janus',-34.9,-52.9],['archives',-52.9,-78.12],
 ['bunker',-78.12,-102.72],['chercheur',-102.72,-119.16],['separation',-119.16,-144.12],
 ['puits',-144.12,-168.7],['ancrages',-168.7,-188.4],['coeur',-188.4,EXTRACTION.back],
];
export const AREAS=roomLayout.map(([id,z2,z1],i)=>({id,label:Geo.ZONES[i].title,x1:-4,x2:22,z1,z2,
 ...(i>0&&i<6?{roof:[0,8.4,8.3,4.64,4.38,5.72][i]}:{})}));
export function areaAt(x,z){return AREAS.find(a=>z<=a.z2&&z>=a.z1)?.id??null;}
export function objectiveStations(){return INTERACTIONS;}

function throat(x,z,r){return x>=Geo.CORE_ACCESS.x-EXTRACTION.width*.5+r&&x<=Geo.CORE_ACCESS.x+EXTRACTION.width*.5-r&&z<=EXTRACTION.front&&z>=EXTRACTION.back+r;}
function body(x,z,r=.64,open=true){
 if(Math.hypot(Math.max(0,Math.abs(x-14.12)-.34),Math.max(0,Math.abs(z+213.54)-.275))<r)return false;
 return Geo.canOccupy(x,z,r)||(open&&throat(x,z,r));
}
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
const SIZE=.30,IMIN=-40,IMAX=80,JMIN=-772,JMAX=20,COLS=IMAX-IMIN+1;
const key=(i,j)=>(j-JMIN)*COLS+i-IMIN;
let cachedGrid;
function grid(){
 if(cachedGrid)return cachedGrid;
 const cells=new Uint8Array(COLS*(JMAX-JMIN+1));
 for(let j=JMIN;j<=JMAX;j++)for(let i=IMIN;i<=IMAX;i++)cells[key(i,j)]=+body(i*SIZE,j*SIZE);
 return cachedGrid=cells;
}
function straight(a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15));
 let last=groundSample(a.x,a.z);
 for(let i=1;i<=n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=groundSample(x,z);
  if(!body(x,z)||Math.abs(y-last)>.24)return false;
  last=y;
 }
 return true;
}
function pin(p,cells){
 const u=Math.round(p.x/SIZE),v=Math.round(p.z/SIZE);
 let best=-1,d=Infinity;
 for(let j=Math.max(JMIN,v-3);j<=Math.min(JMAX,v+3);j++)for(let i=Math.max(IMIN,u-3);i<=Math.min(IMAX,u+3);i++){
  const k=key(i,j),q=xyz(i*SIZE,j*SIZE),dd=Math.hypot(q.x-p.x,q.z-p.z);
  if(cells[k]&&dd<d&&straight(p,q)){best=k;d=dd;}
 }
 return best;
}
const fromKey=k=>xyz((k%COLS+IMIN)*SIZE,(Math.floor(k/COLS)+JMIN)*SIZE);
export function findCampaignRoute(a,b){
 if(!body(a.x,a.z)||!body(b.x,b.z))return [];
 if(straight(a,b))return [a,b];
 const cells=grid(),fr=pin(a,cells),to=pin(b,cells);if(fr<0||to<0)return [];
 const queue=new Int32Array(cells.length),from=new Int32Array(cells.length);
 from.fill(-1);from[fr]=fr;queue[0]=fr;let next=1;
 for(let at=0;at<next&&from[to]<0;at++){
  const u=queue[at],i=u%COLS+IMIN,j=Math.floor(u/COLS)+JMIN;
  for(const [di,dj] of directions){
   const ni=i+di,nj=j+dj;if(ni<IMIN||ni>IMAX||nj<JMIN||nj>JMAX)continue;
   const v=key(ni,nj);
   if(!cells[v]||from[v]>=0||!straight(fromKey(u),fromKey(v)))continue;
   from[v]=u;queue[next++]=v;
  }
 }
 if(from[to]<0)return [];
 const points=[b];for(let i=to;i!==fr;i=from[i])points.push(fromKey(i));
 points.push(fromKey(fr),a);points.reverse();
 const route=[a];let k=0;
 while(k<points.length-1){
  let j=k+1;
  while(j+1<points.length&&straight(points[k],points[j+1]))j++;
  route.push(points[j]);k=j;
 }
 return route;
}
const guides=new Map();
export function guideTarget(i,p){
 const stop=INTERACTIONS[i];if(!stop)return p;
 if(straight(p,stop.face))return stop.face;
 if(!guides.has(i))guides.set(i,findCampaignRoute(STAGES[i].checkpoint,stop.face));
 const guide=guides.get(i);if(!guide?.length)return stop.face;
 let near=0;
 for(let j=1;j<guide.length;j++)if(Math.hypot(guide[j].x-p.x,guide[j].z-p.z)<Math.hypot(guide[near].x-p.x,guide[near].z-p.z))near=j;
 for(let j=guide.length-1;j>=near;j--)if(straight(p,guide[j]))return guide[j];
 return guide[near];
}

const loc={
 's5-0':[[13.2,-123.4],[15.0,-124.9],[8.47,-124.7],[17.9,-124.15]],
 arena:[[11.48,-152.26],[1.45,-151.24],[13.72,-152.64],[12.52,-156.33],[1.38,-157.01],[7.1,-165.27]],
 'wave-b':[[12.5,-153.18],[1.23,-151.14],[13,-157.91],[.66,-157.65]],
 's6-2':[[12.91,-156.03],[.61,-158.91],[4.09,-165.3]],
 's7-0':[[3.64,-176.57],[10.67,-175.89],[13.05,-177.19]],
 truth:[[4.12,-177.62],[12.28,-176.69],[13.16,-184.14],[6.36,-185.47]],
 's7-2':[[3.37,-176.52],[12.87,-176.10],[8.90,-185.02]],
};
function toFloor(unit,spot){
 const [x,z]=spot;return {...unit,...xyz(x,z)};
}
function mapUnits(source,offset=0){
 return Object.fromEntries(Object.entries(source).map(([id,units])=>{
  const fallback=points[Original.INTERACTIONS.findIndex(s=>s.id===id)],anchors=loc[id]||[fallback];
  return [id,units.map((u,i)=>toFloor(u,anchors[(i+offset)%anchors.length]))];
 }));
}
export const ENCOUNTERS=mapUnits(Original.ENCOUNTERS);
export const REINFORCEMENTS=mapUnits(Original.REINFORCEMENTS,2);
const patrols=[
 {form:'synth',...xyz(10.68,-58.56),patrolRoute:authoredRound([[10.68,-58.56],[11.13,-59.76],[10.48,-61.81],[9.20,-60.72]],11)},
 {form:'seer',...xyz(11.62,-70.36),patrolRoute:authoredRound([[11.62,-70.36],[12.16,-72.07],[11.62,-74.45],[10.42,-71.56]],11)},
];
export function syncRound(chapter,stage,game,groups,deploy){
 if(stage==='s2-0'||stage==='s2-1'){
  if(!groups.has(LOCAL_ROUND_GROUP))deploy(LOCAL_ROUND_GROUP,patrols);
 }else if(groups.has(LOCAL_ROUND_GROUP)){
  const ids=new Set(groups.get(LOCAL_ROUND_GROUP));
  game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete(LOCAL_ROUND_GROUP);
 }
}

const A=Geo.CORE_ACCESS,S=Geo.SHAFT,H=Geo.ANCHORS;
const authoredProps=[
 ...Geo.SOLIDS,
 ...S.consoles.map(p=>({...p,id:'shaft-panel',h:p.h})),
 ...S.apronRails.map(p=>({...p,id:'shaft-rail',h:1.04})),
 {...H.desk,id:'anchor-console',h:1.54},
 ...H.racks.map(p=>({...p,id:'anchor-bay',h:4.15,y:H.stage.rise})),
 ...A.rails.map(p=>({...p,id:'court-rail',h:1.33})),
 ...A.solids.map(p=>({...p,id:'court-structures',h:6.0})),
 {x:14.12,z:-213.54,w:.68,d:.55,h:1.16,id:'core-console'},
 {x:A.x,z:A.zBack-.16,w:11.10,d:.31,h:12,id:'core-seal'},
 {x:A.x,z:EXTRACTION.back-.05,w:4.85,d:.34,h:5.6,id:'passage-fin'},
 ...[-1,1].map(s=>({x:A.x+s*EXTRACTION.width/2,z:-226.70,w:.24,d:6.11,h:5.6,id:'passage-mur-'+s})),

];
const tallObstacle=p=>p.id?.includes('paroi')||p.id?.includes('façade')||p.id?.includes('retour')||p.id?.includes('cloison')||p.id?.includes('fond');
const cols=authoredProps.map(p=>({x:p.x,z:p.z,y:p.y??0,hx:p.w*.5,hz:p.d*.5,
 height:p.h??(tallObstacle(p)?5.6:1.38),collisionYaw:p.yaw??0,navPad:.01,kind:p.id}));
export function buildCollisions({done}={}){return cols.filter(p=>p.kind!=='core-seal'||!done?.has?.('s8-0')).map(p=>({...p}));}
const height=(x,z)=>body(x,z,0)?groundSample(x,z):-64;
function traceGround(a,b){
 const n=Math.max(1,Math.min(96,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*2)));
 for(let i=1;i<=n;i++){
  const t=i/n,y=a.y+(b.y-a.y)*t,h=height(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
  if(y<=h)return t;
 }
 return null;
}
export function createTraversal(){
 let coreOpen=false;
 return {routes:[],lifts:[],bounds:{min:-233,max:28},maxMoveStep:.12,setCoreOpen(open){coreOpen=!!open;},
  height,surfaces:(x,z)=>height(x,z)>-60?[{id:'m18bis-floor',height:height(x,z),surface:['puits','ancrages'].includes(areaAt(x,z))?'metal':'concrete'}]:[],
  routeForSurface:()=>null,traceGround,navigation:{edge:-225,size:127,surface:height},
  // Sans marcheur (choix d'un point d'arrivée), seule la place au sol compte.
  canWalk:(x,z,r=.3,e=null)=>body(x,z,Math.min(r,.67),coreOpen)&&(!e||Math.abs(groundSample(x,z)-groundSample(e.x,e.z))<=.27),
 };
}
