import {BASSINS_SOLIDS} from './m09-bassins-solids.js?v=bassins1';
import {VERRIERES_SOLIDS} from './m09-verrieres-solids.js?v=verrieres1';
import {authoredRound} from './authored-patrol.js';
import {attachGardenRailShots} from './m09-rail-shots.js';
import {cultureTubeCollisions} from './m09-botanical-plan.js';
import {rampCollision,slabCollision} from './world-collision.js';
import {reunionWalls} from './m09-reunion-rules.js';
import {planMidChapter,chapterSpaceCollisions} from './mid-chapter-spaces.js';
// The same metric plan builds the Blender model, physics and mission route.
import {DATA} from './m09-data.js';
import {GARDEN_FLOORS} from './m09-floor-finishes.js';
export {DATA};
export const LEVEL_ID='m09-jardins-suspendus';
export const PLAN=DATA.plan;
export const START=Object.freeze({...PLAN.start});
export const AREAS=Object.freeze(DATA.platforms.map(p=>({...p,x1:p.x-p.r,x2:p.x+p.r,z1:p.z-p.r,z2:p.z+p.r})));
export const areaAt=(x,z)=>DATA.platforms.find(p=>Math.hypot(x-p.x,z-p.z)<=p.r)?.id||'passerelles';
const platforms=new Map(DATA.platforms.map(p=>[p.id,p]));
export function linkEnds(link){const a={...platforms.get(link.a)},b={...platforms.get(link.b)};if(link.start){a.x=link.start[0];a.z=link.start[1];}if(link.end){b.x=link.end[0];b.z=link.end[1];}return[a,b];}
export function linkPoint(link,t){
 const [a,b]=linkEnds(link),length=Math.hypot(b.x-a.x,b.z-a.z);
 const u=Math.max(0,Math.min(1,(t*length-link.startRadius)/(length-link.startRadius-link.endRadius)));
 const stepped=a.y===b.y?u:Math.round(u*link.steps)/link.steps;
 return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,height:a.y+(b.y-a.y)*stepped};
}
export function walkSurfaces(x,z,padding=0){
 const found=[];
 for(const p of DATA.platforms)if(Math.hypot(x-p.x,z-p.z)<=p.r+padding)found.push({id:p.id,height:p.y,surface:GARDEN_FLOORS[p.id].surface});
 for(const l of DATA.links){
  const [a,b]=linkEnds(l),dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);
  if(t<0||t>1)continue;const p=linkPoint(l,t);
  if(Math.hypot(x-p.x,z-p.z)<=l.width/2+padding)found.push({id:l.id,height:p.height,surface:'metal'});
 }
 return found;
}
export function createTraversal(){
 const height=(x,z,time=0,max=Infinity)=>walkSurfaces(x,z).reduce((v,s)=>s.height<=max+.01?Math.max(v,s.height):v,-65);
 return{surfaces:(x,z)=>walkSurfaces(x,z),height,routes:[],lifts:[],maxMoveStep:.075,routeForSurface:()=>null,
  navigation:{edge:-164,size:165,surface:height},bounds:{min:-162,max:162}};
}
export const DOORS=Object.freeze([{id:'access',x:-105,z:115,y:10,width:8,height:8.5}]);
// Thicknesses and widths follow the Blender terrace and walkway meshes.
const terraceDecks=DATA.platforms.map(p=>slabCollision(p.x,p.z,p.y,p.r+.1,p.r+.1,4.4,{shape:'disc',surface:GARDEN_FLOORS[p.id].surface}));
const bridgeDecks=DATA.links.flatMap(link=>{
 const [a,b]=linkEnds(link);
 const count=Math.max(8,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.33),Math.ceil(Math.abs(a.y-b.y)/.17)*2);
 const spans=[];
 for(let i=0;i<count;i++){
  const p=linkPoint(link,i/count),q=linkPoint(link,(i+1)/count);
  const previous=spans.at(-1);
  if(previous&&p.height===q.height&&previous[0][1]===q.height&&previous[1][1]===q.height)previous[1]=[q.x,q.height,q.z];
  else spans.push([[p.x,p.height,p.z],[q.x,q.height,q.z]]);
 }
 return spans.map(([p,q])=>rampCollision(p,q,link.width/2,.58));
});

let gardenRailCache;
function baseBuildCollisions({open=[]}={}){
 gardenRailCache??=attachGardenRailShots(DATA,linkEnds,linkPoint);
 return[...gardenRailCache.map(b=>({...b})),...cultureTubeCollisions(),...terraceDecks,...bridgeDecks,...DOORS.filter(d=>!open.includes(d.id)).map(d=>({kind:'sas fermé ORDRE',x:d.x,z:d.z,hx:d.width/2,hz:.25,y:d.y,height:d.height,doorId:d.id}))];
}
// Physical standing point beside the authored eastern fertigation manifold (-58.247759,23.556,-12.891).
export const M09_VALVE=Object.freeze({x:-58.247759,z:-11.15,y:22,radius:1.75});
export const INTERACTIONS=Object.freeze(PLAN.objectives.map(i=>i.id==='pavilion'?{...i,...M09_VALVE,label:'Rétablir l’irrigation et isoler les capteurs'}:{...i}));
const hints=[
 'Le lecteur d’accès est devant le sas rose. Ouvre-le pour infiltrer les Jardins.',
 'Suis les tubes roses à gauche. Entre dans la serre par la baie vitrée ouverte.',
 'Sors par la baie nord-ouest, monte au palier botanique puis rejoins les vannes du bac hydroponique est.',
 'La grande passerelle traverse le ravin. Ses garde-corps bordent les cascades.',
 'Monte les marches centrales vers la terrasse circulaire. Les deux trajectoires se rejoignent ici.',
 'L’escalier du nord rejoint la grande serre. Le terminal est devant l’arbre biotique.',
 'Sors du dôme par la baie est. Le pont mène aux écrans bleus d’ORDRE.',
 'Descends les escaliers du côté est vers le jardin fleuri. Neutralise sa défense.',
 'Suis la descente rose jusqu’à la plateforme AEGIS et la navette d’évacuation.'
];
export const STAGES=Object.freeze([...INTERACTIONS.map((p,i)=>({id:p.id,label:p.label,hint:hints[i],checkpoint:i===0?START:{...INTERACTIONS[i-1],yaw:0}})),{id:'fin',label:'Les Jardins sont libres',hint:'Retourne à la planque.',checkpoint:{...INTERACTIONS.at(-1),yaw:0}}]);
export const STAGE_INDEX=Object.freeze(Object.fromEntries(STAGES.map((s,i)=>[s.id,i])));
export const HOLDS=Object.freeze({control:24,extraction:16});
export const SUPPLIES=Object.freeze([
 {kind:'heal',x:-99,z:90,y:14},{kind:'cell',x:-95,z:64,y:14},
 {kind:'heal',x:-69,z:6,y:22},{kind:'cell',x:5,z:-18,y:34},
 {kind:'heal',x:3,z:-72,y:46},{kind:'cell',x:100,z:-52,y:46},
 {kind:'heal',x:100,z:12,y:32},{kind:'cell',x:111,z:75,y:22}
]);
// Small squads arrive on the actual terrace at the correct height, never through a wall.
const surveillance=authoredRound([[76,-63],[78.5,-63],[78.5,-59.5],[76,-59.5]],18);
export const CONTROL_PATROLS=Object.freeze([{form:'listener',x:76,z:-63,patrolRoute:surveillance}]);
export const ENCOUNTERS=Object.freeze({
 access:[],
 research:[{form:'scuttler',x:-95,z:68},{form:'stalker',x:-85,z:66},{form:'probe',x:-88,z:47},{form:'probe',x:-103,z:72},{form:'stalker',x:-94,z:57}],
 pavilion:[{form:'bulwark',x:-62,z:1},{form:'stalker',x:-71,z:1}],
 bridge:[{form:'probe',x:-10,z:20},{form:'probe',x:-2,z:25}],
 core:[{form:'synth',x:-17,z:-74},{form:'stalker',x:1,z:-79},{form:'probe',x:8,z:-105}],
 control:[{form:'bulwark',x:85,z:-53},{form:'probe',x:104,z:-54}],
 liberation:[{form:'brute',x:85,z:2},{form:'stalker',x:100,z:7},{form:'probe',x:94,z:-9}],
 extraction:[{form:'probe',x:93,z:72},{form:'stalker',x:110,z:91}]
});

let midSpacesCache=null;
export function midChapterSpaces(){if(!midSpacesCache){const t=createTraversal(),routes=DATA.links.flatMap(l=>{const [a,b]=linkEnds(l),n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/1.5);return Array.from({length:n+1},(_,i)=>{const p=linkPoint(l,i/n);return [p.x,p.height,p.z]});});midSpacesCache=planMidChapter({chapter:9,areas:AREAS.map(p=>({...p,height:p.height??p.y??0})),base:baseBuildCollisions({open:DOORS.map(d=>d.id)}),interactions:INTERACTIONS,encounters:ENCOUNTERS,supplies:SUPPLIES,stages:STAGES,doors:DOORS.map(d=>({...d,fixed:d.fixed??(d.axis==='x'?d.z:d.x),centre:d.centre??(d.axis==='x'?d.x:d.z)})),heightAt:(x,z,y)=>t.height(x,z,0,y),specs:[["research","bench","PINK / ANALYSES BOTANIQUES"],["pavilion","bench","JANUS / CULTURES"],["control","server","ORDRE / DISTRIBUTION OPTIQUE"],["extraction","control","AEGIS / LOGISTIQUE"]],routes});}return midSpacesCache;}
export function buildCollisions(options={}){return [...baseBuildCollisions(options),...chapterSpaceCollisions(midChapterSpaces()),...reunionWalls(options.reunionBroken),...VERRIERES_SOLIDS,...BASSINS_SOLIDS];}
