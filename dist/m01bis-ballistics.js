import {archiveGround} from './m01bis-world.js';
import {M01_MESURES} from './m01-solides.js';
import {M01_EDGE_WALLS,M01_EDGE_COLLIDERS} from './m01bis-edge-plan.js';

// Match the campaign-bis Blender props, not the legacy arena's fence.
const same=(a,b)=>Math.abs(a-b)<.016;
const at=(x,z,pts)=>pts.some(([a,b])=>same(x,a)&&same(z,b));
const tube=(a,b,r,surface='metal')=>({a,b,r,surface});
const slab=(x,z,y,hx,hz,height,surface='concrete')=>({x,z,y,hx,hz,height,surface});
const street=[[25.2,-44.75],[24.12,-45.42],[38.4,-45.73],[48,-37.45]];
const jersey=[[29.3,-82.5],[30.95,-82.5],[32.61,-82.5],[17.65,-86.35],[46.2,-90.84],[47.86,-90.84]];
const rampRuns=[-86.42,-86.08,-82.09,-78.10,-74.11,-70.12,-66.13,-65.94];
const boxBounds=parts=>{
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of parts){
  const u=p.a?p.a.map((v,i)=>Math.min(v,p.b[i])-p.r):[p.x-p.hx,p.y,p.z-p.hz];
  const v=p.a?p.a.map((v,i)=>Math.max(v,p.b[i])+p.r):[p.x+p.hx,p.y+p.height,p.z+p.hz];
  for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],u[i]-.002);hi[i]=Math.max(hi[i],v[i]+.002);}
 }
 return slab((lo[0]+hi[0])/2,(lo[2]+hi[2])/2,lo[1],(hi[0]-lo[0])/2,(hi[2]-lo[2])/2,hi[1]-lo[1]);
};
const measured=(b,parts,other={})=>({...b,...other,shotParts:parts,shotBounds:boxBounds(parts)});
// Toutes les autres emprises déclarées à la main : hauteur et pièces relevées sur le décor visible.
const cle=(x,z,hx,hz)=>[x,z,hx,hz].map(v=>Math.round(v*1000)).join(',');
const mesures=new Map(M01_MESURES.map(m=>[cle(...m),m]));
function mesure(b){
 const m=mesures.get(cle(b.x,b.z,b.hx,b.hz));if(!m)return b;
 const [x,z,,,height,y,surface,parts]=m;
 return {...b,y,height,surface,...(parts?{shotParts:parts.map(([a,c,e,f,g,h])=>({x:(a+c)/2,z:(g+h)/2,y:y+e,hx:(c-a)/2,hz:(h-g)/2,height:f-e,surface})),
  shotBounds:boxBounds(parts.map(([a,c,e,f,g,h])=>slab((a+c)/2,(g+h)/2,y+e,(c-a)/2,(h-g)/2,f-e)))}:{})};
}
export function m01bisShotCollider(b,stage){
 const {x,z}=b;
 if(stage===8&&at(x,z,street)){
  const parts=[slab(x,z,.15,.72,.075,.88,'metal')];
  for(const s of [-1,1])parts.push(slab(x+s*.57,z,0,.065,.44,.246,'metal'));
  return measured(b,parts,{height:1.04,surface:'metal'});
 }
 if(stage===12&&at(x,z,jersey)){
  const parts=[slab(x,z,.05,.758,.345,.27),slab(x-.013,z,.32,.676,.345,.26),
   slab(x-.030,z,.58,.574,.345,.24),slab(x-.046,z,.82,.473,.345,.141),
   ...[-.28,.29].map(d=>tube([x+d,.955,z-.22],[x+d,.989,z+.16],.018))];
  return measured(b,parts,{height:1.01});
 }
 if(stage===15&&same(x,74.55)&&(same(z,-89.90)||same(z,-82.33))){
  const a=70.7,c=78.4,parts=[.22,1.14,1.62].map(y=>tube([a,y,z],[c,y,z],.029));
  for(let j=0;j<=4;j++){const v=a+(c-a)*j/4;parts.push(slab(v,z,0,.0475,.054,1.72,'metal'),slab(v,z,0,.16,.13,.143));}
  for(let j=0;j<23;j++)for(const d of [-1,1]){
   const v=a+.34*j,u=Math.min(c,Math.max(a,v+d*.56));parts.push(tube([v,.23,z+.014*d],[u,1.58,z+.014*d],.007));
  }
  return measured(b,parts,{height:1.72,noPlayerCover:true});
 }
 if((stage===18||stage===19)&&(same(x,117)||same(x,120.13)||same(x,120.1))){
  const railX=same(x,117)?117.16:119.94,parts=[];
  for(let i=1;i<rampRuns.length;i++){
   const a=rampRuns[i-1],c=rampRuns[i];if(c<z-b.hz-.7||a>z+b.hz+.7)continue;
   for(const h of [.48,1.09])parts.push(tube([railX,archiveGround(a)+h,a],[railX,archiveGround(c)+h,c],.044));
   for(const s of [a,(a+c)*.5])parts.push(tube([railX,archiveGround(s)+.055,s],[railX,archiveGround(s)+1.08,s],.039));
   parts.push(tube([railX,archiveGround(a)+.082,a],[railX,archiveGround(c)+.082,c],.087,'concrete'));
  }
  if(parts.length)return measured(b,parts,{noPlayerCover:true});
 }
 const group=stage===8?'street':stage===12?'west':stage===15?'bridge':stage==null?'station':null;
 const i=group?(M01_EDGE_COLLIDERS[group]?.findIndex(p=>same(p[0],x)&&same(p[1],z))??-1):-1;
 if(i>=0){
  const q=M01_EDGE_WALLS[group][i],s=q.kind==='brick'?'brick':'concrete';
  return measured(b,[
   slab(x,z,q.y-.14,b.hx,b.hz,q.h+.14,s),
   slab(x,z,q.y-.125,b.hx+.03,b.hz+.03,.43),
   slab(x,z,q.y+q.h-.10,b.hx+.025,b.hz+.025,.11)
  ],{y:q.y-.14,height:q.h+.14,surface:s});
 }
 return mesure(b);
}
