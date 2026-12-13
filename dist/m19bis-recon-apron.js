import {strataNoise} from './campaign-massif-sculpt.js?v=cretes-1';
import {RECON_SAS as P} from './m19bis-recon-sas-plan.js';

const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const width=z=>4.65+.78*smooth((z+92)/8);
const centre=z=>P.x-1.42*smooth((z+90)/12)+1.85*smooth((-z-93)/8);
export const RECON_APRON=Object.freeze({from:-79,to:-101});

// The two hillside paths converge on a single landing. It follows the original
// walking grade, rather than inserting a new step or a flat floating slab.
export function makeReconApron(T,height,{low=false}={}){
 const positions=[],indices=[],uv=[],colors=[],cols=low?14:20,rows=low?44:66;
 for(let j=0;j<=rows;j++){
  const z=RECON_APRON.from+(RECON_APRON.to-RECON_APRON.from)*j/rows;
  for(let i=0;i<=cols;i++){
   const u=2*i/cols-1,x=centre(z)+u*width(z);
   const v=strataNoise(x,z,4.4,821),w=strataNoise(x,z,13,824),a=strataNoise(x,z,8,833);
   const alpha=smooth((.998-Math.abs(u)+(v-.52)*.06)/.18)*smooth((Math.min(j,rows-j)/rows)/.14);
   const tone=.61+v*.17+w*.15+Math.exp(-(u*u*5))*.09;
   positions.push(x,height(x,z)+.038,z);
   uv.push(x*.29+(a-.5)*.11,-z*.29+(v-.5)*.13);
   colors.push(tone+w*.056,tone+w*.019,tone+(.52-a)*.06,alpha);
   if(i&&j){const k=positions.length/3-1;indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);}
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['uv',uv,2],['color',colors,4]]){
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 }
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

export function reconJointPlan(){
 return [
  {from:[-2.27,-96.2],to:[4.33,-95.97],w:.066,kind:'joint'},
  {from:[-2.13,-93.36],to:[4.13,-93.36],w:.075,kind:'joint'},
  {from:[-2.14,-88.54],to:[4.15,-88.54],w:.078,kind:'joint'},
  {from:[-.68,-84.62],to:[3.92,-84.96],w:.05,kind:'joint'},
  {from:[-3.85,-84.9],to:[-3.18,-89.62],w:.23,kind:'drain'},
  {from:[5.37,-85.35],to:[5.18,-89.61],w:.23,kind:'drain'},
  {from:[-3.21,-92.36],to:[-3.06,-94.89],w:.23,kind:'drain'},
  {from:[5.27,-92.41],to:[5.5,-95.18],w:.23,kind:'drain'}
 ];
}

// All slots and metal lips are patterned on a single geometry instead of a
// long chain of boxes between the old and new footing.
export function makeReconJoints(T,height,which){
 const p=[],uv=[];
 function rectangle(ax,az,bx,bz,w,bias){
  const dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),nx=-dz/d*w/2,nz=dx/d*w/2;
  const rows=Math.max(1,Math.ceil(d/.5));
  function v(t,q){
   const x=ax+dx*t+nx*q,z=az+dz*t+nz*q;p.push(x,height(x,z)+bias,z);uv.push(x*.72,-z*.72);
  }
  for(let i=0;i<rows;i++){
   const t=i/rows,s=(i+1)/rows;
   v(t,-1);v(t,1);v(s,1);v(t,-1);v(s,1);v(s,-1);
  }
 }
 for(const r of reconJointPlan()){
  const [a,z]=r.from,[b,v]=r.to;
  if(which==='base')rectangle(a,z,b,v,r.w,.051);
  else if(r.kind==='drain'){
   const dx=b-a,dz=v-z,l=Math.hypot(dx,dz),steps=Math.floor(l/.14),nx=-dz/l,nz=dx/l;
   for(let j=1;j<steps;j++){
    const t=j/steps,x=a+dx*t,k=z+dz*t;
    rectangle(x-.11*nx,k-.11*nz,x+.11*nx,k+.11*nz,.050,.060);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
