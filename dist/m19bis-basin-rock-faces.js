import {rockRib,strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
import {approachRockRings} from './m19bis-approach-finish.js?v=eboulis-1';

const seed=n=>{const s=Math.sin(81.25+n*39.293)*47657.29;return s-Math.floor(s);};
// Basalt-like shelves in the far natural bank. Center and full footprint stay
// west of the industrial wall, so no additional navigation collision is needed.
export function basinRockSites({low=false}={}){
 const sites=[];
 for(let i=0;i<38;i++){
  if(low&&i%3===2)continue;
  const z=-245-i*1.53+(seed(i+4)-.5)*2.4;
  const w=2.3+seed(i*13+2)*3.95,h=2.15+seed(i*13+4)*4.65,d=2.55+seed(i*13+5)*3.54;
  const x=-29.3-w*.53-seed(i*13+7)*6.8;
  sites.push({x,z,w,h,d,id:i*41+273});
 }
 return sites;
}
export const buildBasinRockFaces=(T,height,opts={})=>buildRockFaces(T,height,basinRockSites(opts),opts);
export function buildRockFaces(T,height,sites,{low=false}={}){
 const pts=[];
 for(const p of sites){
  const y=height(p.x,p.z)-.39;
  const rings=approachRockRings(p.x,y,p.z,p.w,p.h,p.d,p.id);
  if(low)rings.splice(3,1);
  for(const v of rings[0])v[1]=Math.min(v[1],height(v[0],v[2])-.58);
  // Keep the rise irregular along Z rather than building regular horizontal ledges.
  for(let j=1;j<rings.length;j++)for(const [i,v] of rings[j].entries()){
   const t=j/(rings.length-1),r=rockRib(v[0],v[1],v[2],p.id,2.1);
   const shift=1+(r*.30+(strataNoise(v[0],v[2],2.7,p.id+10)-.5)*.11)*Math.sin(t*Math.PI*.85);
   v[0]=p.x+(v[0]-p.x)*shift;v[2]=p.z+(v[2]-p.z)*shift;
   v[1]+=((seed(p.id+i*19)-.5)*.22+r*.43)*p.h*t;
  }
  const n=rings[0].length;
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,a=rings[j-1][i],b=rings[j-1][k],c=rings[j][i],d=rings[j][k];
   if((i+j+p.id)%2)pts.push(...a,...c,...d,...a,...d,...b);
   else pts.push(...a,...c,...b,...b,...c,...d);
  }
  const top=rings.at(-1),center=top.reduce((p,q)=>p.map((v,j)=>v+q[j]/n),[0,0,0]);center[1]+=.14;
  for(let i=0;i<n;i++)pts.push(...top[i],...center,...top[(i+1)%n]);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
 return {geo,sites:sites.length,triangles:pts.length/9};
}
