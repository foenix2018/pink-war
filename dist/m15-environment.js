import {spaceCollisions} from './m15-spaces.js';
import {galleryCollisions,galleryShelter} from './m15-gallery.js';
import * as L from './m15-layout.js';
// Authoritative terrain and authored mission objects remain the sole physics sources.
const hash=(x,z,k=0)=>{let n=Math.imul(Math.round(x*101)+k*73,374761393)+Math.imul(Math.round(z*97)-k*17,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const distRect=(o,x,z)=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz));
let rockCache=null;
export function m15RockPlan({compact=false}={}){
 if(!rockCache)rockCache=buildRocks();
 if(!compact)return rockCache;
 const large=rockCache.filter(r=>r.size>=1.30),small=rockCache.filter(r=>r.size<1.30);
 return [...large,...small.slice(0,Math.max(0,120-large.length))];
}
function buildRocks(){
 const rocks=[],cols=L.buildCollisions(),waypoints=[...L.INTERACTIONS,...L.EXPLORATION_LOGS,...L.SUPPLIES];
 // Deterministic outcrops only beyond the authored walking areas; no new obstacle in an encounter or guide.
 for(let i=0;i<1800&&rocks.length<240;i++){
  const x=-185+370*hash(i,29,1),z=-185+370*hash(i,13,2),size=.38+Math.pow(hash(i,71,3),2)*2.1;
  if(L.inside(x,z)||[[-1,0],[1,0],[0,-1],[0,1]].some(([u,v])=>L.inside(x+u*(size+2.6),z+v*(size+2.6))))continue;
  if(cols.some(o=>distRect(o,x,z)<size+1.1)||waypoints.some(o=>Math.hypot(o.x-x,o.z-z)<size+5.0))continue;
  const y=L.groundSample(x,z),dx=L.groundSample(x+1,z)-L.groundSample(x-1,z),dz=L.groundSample(x,z+1)-L.groundSample(x,z-1);
  if(y<-27||Math.hypot(dx,dz)>4.4||rocks.some(o=>Math.hypot(o.x-x,o.z-z)<o.size+size+.9))continue;
  rocks.push({x,z,y,size,h:size*(.5+hash(i,31,4)*.43),rot:hash(i,67,5)*Math.PI*2,tint:hash(i,19,6)>.61?'rockDark':'rock',snow:y>11&&hash(i,4,7)>.63});
 }
 return rocks;
}
export function m15WorldCollisions(options){
 const rocks=m15RockPlan().filter(r=>r.size>=1.30);
 // Both quality profiles render every collidable rock; only small gravel can disappear.
 return [...L.buildCollisions(options),...L.RESEARCH_STATIONS,...L.FIELD_STATIONS,...spaceCollisions(),...galleryCollisions(),...rocks.map(r=>({kind:'rock',x:r.x,z:r.z,y:r.y,hx:r.size*.52,hz:r.size*.48,height:r.h*.88,navPad:.08}))];
}
const clamp01=v=>Math.min(1,Math.max(0,v));
const eased=v=>{const t=clamp01(v);return t*t*(3-2*t);};
export function mountainTint(x,z,y,walk,slope){
 const v=hash(x,z,2),strata=.5+.5*Math.sin(y*.58+x*.033-z*.012);
 if(walk)return [.52+v*.035,.54+v*.035,.57+v*.035];
 const creases=.5+.5*Math.sin(x*.31+z*.44+Math.sin(z*.072)*2.1);
 const distant=Math.max(Math.abs(x),Math.abs(z))>190;
 const altitude=eased((y-(distant?28:10))/34);
 const shade=clamp01(1-slope*(distant?.20:.56));
 const permanent=eased((y-77)/56)*(distant?.82:.48);
 const snow=Math.max(permanent*(.57+.43*creases),altitude*clamp01(shade*.82+creases*.48));
 const stone=.42+strata*.105+v*.055;
 // Vertex weights are linear. Snow boosts the dark shared rock scan while keeping its strata.
 const ice=2.39+v*.32+(distant?1.46:0);
 return [stone*(1-snow)+snow*ice*.94,stone*(1-snow)*1.04+snow*ice*.99,stone*(1-snow)*1.12+snow*ice*1.05];
}
// A horseshoe of staggered glacial shoulders, arêtes and couloirs beyond the physical 380 m grid.
const MASSIF=[
 [-164,-288,62,47,193,-.54],[-21,-314,64,61,243,.34],[125,-294,62,44,190,.58],
 [-285,-105,68,61,170,.35],[301,-97,50,73,170,-.52],
 [-313,132,52,81,120,.5],[268,158,65,57,127,-.38],[-30,295,115,49,116,.38],
];
export function distantRelief(x,z){
 const edge=Math.max(Math.abs(x),Math.abs(z))-190;
 if(edge<=0)return 0;
 let core=0,secondary=0;
 for(const [cx,cz,rx,rz,h,angle] of MASSIF){
   const dx=x-cx,dz=z-cz,c=Math.cos(angle),s=Math.sin(angle);
   const u=(dx*c+dz*s)/rx,w=(-dx*s+dz*c)/rz;
   const stone=Math.exp(-.60*(u*u+w*w))*Math.max(0,1-.28*Math.abs(.84*u+.43*w)-.17*Math.abs(w));
   const cleft=Math.pow(.5+.5*Math.cos(u*10.8+w*3.4+Math.sin(w*4.8)*.62),7);
   const shards=.72+.23*Math.abs(Math.sin(u*3.7+w*1.6))+.066*Math.sin(z*.204+x*.133)-cleft*.16;
   const e=h*stone*shards;
   if(e>core){secondary=core;core=e;}else secondary=Math.max(secondary,e);
 }
 const churn=(.5+.5*Math.sin((x+z)*.042+Math.sin(z*.027)*2.3))*15;
 return eased(edge/52)*(core+secondary*.10+12+churn);
}
export function m15AlpineSnow(x,z,y,slope){
 const edge=Math.max(Math.abs(x),Math.abs(z))-190;
 if(edge<=0)return 0;
 const wind=.5+.5*Math.sin(x*.087+z*.153+Math.sin(x*.032-z*.059)*2.12);
 const gully=Math.pow(.5+.5*Math.cos(x*.212-z*.087+Math.sin(z*.091)*1.5),4);
 return eased(edge/29)*eased((y-39)/76)*clamp01(.95-slope*.14+.22*wind-.48*gully);
}
export function m15Surface(x,z){
 const a=L.areaAt(x,z);
 if(a==='nyx-lab'||a==='nyx-sas')return 'metal';
 if(L.ROOMS.some(r=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2))return 'concrete';
 if(['archive-pods','pods-data','data-destruct'].includes(a))return 'concrete';
 return 'gravel'; // documented approximation of compressed mountain paths, not a snow recording.
}
export function m15Shelter(x,z){if(['nyx-lab','nyx-sas'].includes(L.areaAt(x,z)))return .96;if(galleryShelter(x,z))return .68;return L.ROOMS.some(r=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2)? .88:['archive-pods','pods-data','data-destruct'].includes(L.areaAt(x,z))?.42:0;}
export function coniferGeometry(T,{compact=false,snow=false}={}){
 // Irregular overlapping branch silhouettes rather than smooth cones.
 const p=[],indices=[],n=compact?8:12,tiers=compact?5:7;
 for(let j=0;j<tiers;j++){
  const y=.12+j*.78/tiers,r=(.36*(1-j/tiers)+.032),base=p.length/3,phase=j*1.17;
  p.push(0,y+.23+(snow?.055:0),0);
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n+phase,rr=r*(i%2?.63:1)*( .87+.15*Math.sin(i*3.1+j));p.push(Math.cos(a)*rr*(snow?.83:1),y+(snow?.04:0)+.035*Math.sin(i*2.7+j),Math.sin(a)*rr*(snow?.83:1));}
  p.push(0,y-.045+(snow?.05:0),0);
  for(let i=0;i<n;i++){const a=base+1+i,b=base+1+(i+1)%n;indices.push(base,b,a,base+n+1,a,b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
