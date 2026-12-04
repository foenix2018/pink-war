import {Assembly, limb, matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Covered terminal alcove, open to the front. Footings, rear lip and
// blocking structure lie away from the interactable and the central lane.
const X=-8,Z=14;
const roofY=z=>2.57+(Z+.88-z)*.112;
const pillars=[-1,1].map(s=>[X+s*1.41,Z-.96]);
const baffle={x:X,z:Z-.96,hx:1.34,hz:.045,y:.04,height:roofY(Z-.96)-.10,surface:'metal'};
export const GALLERY_FRAMES=Object.freeze([...pillars.flatMap(([x,z])=>[
 {x,z,hx:.12,hz:.12,y:0,height:.14,surface:'metal'},
 {x,z,hx:.066,hz:.067,y:.14,height:roofY(z)-.185,surface:'metal'}
]),baffle].map(Object.freeze));
export function buildGalleryCover(T,parent,{M,low=false}){
 const a=new Assembly(),g=new T.Group();g.name='N02 / Galerie HELIX · couverture du terminal';parent.add(g);
 const put=(geo,m,p=null)=>{a.add(geo,m,p,!low);geo.dispose();};
 const box=(m,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,matrix(p));
 const rod=(m,p,q,r=.023)=>put(limb(p,q,r,r,6),m);
 const outline=(x,z,w,d,c)=>[[-w/2+c,-d/2],[w/2-c,-d/2],[w/2,-d/2+c],[w/2,d/2-c],
 [w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]].map(([u,v])=>[x+u,z+v]);
 const slope=roofY;
 for(const [x,z] of pillars){
  const plinth=outline(x,z,.238,.238,.03),stem=outline(x,z,.13,.134,.019);
  put(profileStrips(T,[[0,plinth],[.08,plinth],[.14,stem],[slope(z)-.066,stem]],.38),M.iron);
  put(basinPlane(T,plinth,.081),M.plaster);
  box(M.dark,[x,slope(z)-.078,z],.15,.035,.15);
  rod(M.iron,[x,2.25,z],[x,slope(z+.67)-.072,z+.67],.044);
  rod(M.dark,[x,slope(Z-1.11)-.086,Z-1.11],[x,slope(Z+1.10)-.086,Z+1.10],.043);
 }
 box(M.wall,[X,baffle.y+baffle.height/2,baffle.z],2*baffle.hx,baffle.height,.071);
 for(let i=0;i<11;i++){
  const x=X-1.225+i*.245;
  box(M.iron,[x,1.368,baffle.z+.039],.041,2.646,.023);
 }
 for(const y of [.15,1.30,2.60])box(M.iron,[X,y,baffle.z+.039],2.716,.045,.045);
 const rim=[[-1.62,-1.13],[1.62,-1.13],[1.72,-.99],[1.72,1.02],[1.55,1.15],[-1.55,1.15],[-1.72,1.02],[-1.72,-.99]]
   .map(([x,z])=>[x+X,z+Z]);
 const roof=(below)=>{
  const patch=basinPlane(T,rim,0),pos=patch.attributes.position;
  if(below){const ix=patch.index.array;for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];patch.index.needsUpdate=true;}
  for(let i=0;i<pos.count;i++)pos.setY(i,slope(pos.getZ(i))-(below?.062:0));
  patch.computeVertexNormals();put(patch,M.iron);
 };
 roof(false);roof(true);
 for(let i=0;i<rim.length;i++){
  const [x,z]=rim[i],[x2,z2]=rim[(i+1)%rim.length];
  rod(M.dark,[x,slope(z)-.025,z],[x2,slope(z2)-.025,z2],.036);
 }
 const n=low?10:17;
 for(let i=0;i<=n;i++){
  const x=X-1.49+i*(2.98/n);
  rod(M.plaster,[x,slope(Z-.98)+.012,Z-.98],[x,slope(Z+.98)+.012,Z+.98],.020);
 }
 rod(M.dark,[X-1.53,2.508,Z+1.15],[X+1.53,2.488,Z+1.15],.046);
 rod(M.iron,[X+1.52,2.49,Z+1.15],[X+1.63,2.39,Z+1.07],.029);
 const meshes=a.build(g);for(const item of a.items)item.geometry.dispose();
 return meshes;
}
