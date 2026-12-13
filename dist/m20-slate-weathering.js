// Dark metamorphic slate with broken cleavage, iron staining and coarse scree.
// Local aggregate geometry is unchanged. The atlas wraps without a seam, while
// world-scale outcrops and drainage differ across the entire massif.
import {strataNoise,rockRib} from './campaign-massif-sculpt.js?v=cretes-1';
const unit=x=>Math.max(0,Math.min(1,x));
const ease=(a,b,x)=>{const u=unit((x-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=(x,n)=>(x%n+n)%n;
function fractureCell(u,v,n,seed,hash){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);
 let a=100,b=100,grain=0;
 for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
  const m=i+di,k=j+dj,H=wrap(m,n),V=wrap(k,n);
  const dx=m+.12+.76*hash(H,V,seed)-x,dy=k+.12+.76*hash(H,V,seed+7)-y;
  const d=dx*dx+dy*dy;
  if(d<a){b=a;a=d;grain=hash(H,V,seed+113);}else if(d<b)b=d;
 }
 return [Math.sqrt(b)-Math.sqrt(a),grain];
}
export function slateAtlasTexel(u,v,tileNoise,hash){
 const n=(x,y,n,s)=>tileNoise(x,y,n,s+620);
 const warpU=u+(n(u,v,4,12)-.5)*.11,warpV=v+(n(u,v,5,21)-.5)*.14;
 const large=n(warpU,warpV,5,8),fines=n(warpU,warpV,57,11),grit=n(u,v,103,23);
 const grains=n(warpU,warpV,25,5),wash=n(u,v,3,16);
 const [gap,slab]=fractureCell(warpU,warpV+u,10,887,hash);
 const shortCuts=1-ease(.011,.09,gap);
 // Short cleavage veins fade along each slab rather than making horizontal stripes.
 const plane=n(warpU*2,warpV*3,13,28);
 const cleavage=(1-ease(.018,.092,Math.abs(plane-.52)))*ease(.31,.67,large)*.41;
 const cracks=unit(shortCuts*(.59+.35*grains)+cleavage);
 const dry=.62+.24*(slab-.5)+.19*(large-.5)+.22*(grains-.5)+.13*(fines-.5)+.13*(grit-.5)-.31*cracks;
 const iron=ease(.49,.81,wash)*ease(.33,.63,large)*(.09+.46*cracks);
 const mica=ease(.65,.94,grit)*ease(.49,.77,grains)*.075;
 const h=unit(.30+.43*slab+.24*grains+.11*fines-.43*cracks);
 return [unit(dry*.98+iron*.34+mica),unit(dry*1.01+iron*.105+mica),unit(dry*1.055-iron*.24+mica*.82),h];
}
export function veilleRockWeights(x,y,z,ny){
 const warp=(strataNoise(x,z,36,2021)-.5)*14,slopes=1-Math.max(0,Math.min(1,ny));
 const runoff=1-Math.abs(2*strataNoise(x+warp,z-y*.35,42,2085)-1);
 const fissures=rockRib(x,y,z,2043,12),sediment=strataNoise(x,z,21,2067);
 const opening=ease(.23,.72,slopes);
 return {
  face:opening*ease(.24,.74,strataNoise(x+warp,z+y*.23,57,2061))*(.60+.40*ease(-.25,.25,fissures)),
  talus:(1-opening)*ease(.28,.65,sediment),
  wet:ease(.55,.95,runoff)*ease(-.17,.23,-fissures)*(.45+.55*opening),
  iron:ease(.43,.79,strataNoise(x+warp+y*.21,z,62,2046))*ease(.29,.83,sediment),
  mineral:(.60*fissures+.40*(strataNoise(x,z+y*.36,30,2028)-.5)),
 };
}
export function weatherVeilleRock(T,geometry,{protectedGround=null,far=false}={}){
 const positions=geometry.attributes.position,norm=geometry.attributes.normal,color=geometry.attributes.color;
 if(!norm||!color)throw new Error('Veille rock grade needs surface normals and base colors.');
 const slate=new T.Color(0x7d8590),scree=new T.Color(0x877b70),stained=new T.Color(0x86614c),
  damp=new T.Color(0x3c4651),h=new T.Color();
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  if(protectedGround?.(x,z))continue;
  const s=veilleRockWeights(x,y,z,norm.getY(i));
  h.fromBufferAttribute(color,i).lerp(slate,.19+s.face*.48)
   .lerp(scree,s.talus*.41).lerp(damp,s.wet*(far?.45:.60)).lerp(stained,s.iron*.64);
  h.multiplyScalar(.94+s.mineral*.57);
  color.setXYZ(i,h.r,h.g,h.b);
 }
 color.needsUpdate=true;
 return geometry;
}
