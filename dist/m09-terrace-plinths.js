import {DATA} from './m09-data.js';

const forms={research:{freq:6,depth:2.08,inset:1.04},pavilion:{freq:4,depth:1.55,inset:.63}};
const TAU=Math.PI*2;
const diff=(a,b)=>Math.min((a-b+TAU)%TAU,(b-a+TAU)%TAU);
export function m09TerracePlinthPlan(data=DATA){
 const by=new Map(data.platforms.map(p=>[p.id,p]));
 return data.platforms.filter(p=>Object.hasOwn(forms,p.id)).map(p=>({...p,...forms[p.id],
  linkAngles:data.links.flatMap(l=>{
   const other=l.a===p.id?by.get(l.b):l.b===p.id?by.get(l.a):null;
   return other?[Math.atan2(other.z-p.z,other.x-p.x)]:[];
  })
 }));
}
const PLAN=m09TerracePlinthPlan();

// Shape only the original folded seam between the upper and lower rims.
// Their attachment rings and every vertex at deck level remain untouched.
export function shapeM09TerracePlinths(geometry,material){
 const p=geometry?.attributes?.position,n=geometry?.attributes?.normal;
 if(material!=='facade'||!p||!n)return 0;
 const changed=new Set(),surfaces=new Map();
 for(let i=0;i<p.count;i++){
  const h=p.getY(i),x=p.getX(i),z=p.getZ(i);
  for(const block of PLAN){
   const dx=x-block.x,dz=z-block.z,r=Math.hypot(dx,dz),depth=block.y-h;
   if(depth<=.24||depth>4.47||Math.abs(r-block.r)>1.05)continue;
   surfaces.set(i,block.id);
   if(Math.abs(depth-1)>.075)break;
   const a=Math.atan2(dz,dx),edge=block.linkAngles.reduce((v,b)=>Math.min(v,diff(a,b)),Math.PI);
   // Preserve the lips of the adjoining walkways; taper back into the baseline.
   const f=Math.min(1,Math.max(0,(edge-.293)/.24));
   if(f<.001)break;
   const rhythm=.52+.48*Math.cos(a*block.freq+.92);
   const target=block.r-block.inset-rhythm*(block.id==='research'?.58:.27);
   const nr=r+(target-r)*f,ny=h-(block.depth-1)*f*(.85+.15*rhythm);
   p.setXYZ(i,block.x+dx*nr/r,ny,block.z+dz*nr/r);changed.add(i);
   break;
  }
 }
 if(!changed.size)return 0;
 const ix=geometry.index,tri=ix?ix.count:p.count,acc=new Map();
 function add(i,x,y,z){const v=acc.get(i)??[0,0,0];v[0]+=x;v[1]+=y;v[2]+=z;acc.set(i,v);}
 for(let k=0;k<tri;k+=3){
  const ia=ix?ix.getX(k):k,ib=ix?ix.getX(k+1):k+1,ic=ix?ix.getX(k+2):k+2;
  if(![ia,ib,ic].some(i=>changed.has(i)))continue;
  const u=[p.getX(ib)-p.getX(ia),p.getY(ib)-p.getY(ia),p.getZ(ib)-p.getZ(ia)];
  const v=[p.getX(ic)-p.getX(ia),p.getY(ic)-p.getY(ia),p.getZ(ic)-p.getZ(ia)];
  const xyz=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  for(const i of [ia,ib,ic])if(surfaces.has(i))add(i,...xyz);
 }
 for(const [i,[x,y,z]] of acc){
  const l=Math.hypot(x,y,z);if(l>1e-8)n.setXYZ(i,x/l,y/l,z/l);
 }
 p.needsUpdate=n.needsUpdate=true;
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return changed.size;
}
