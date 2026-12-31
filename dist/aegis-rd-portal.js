import {horsBoite} from './planque-coupe.js';
import {RD_PORTAL} from './aegis-rd-layout.js?v=rd6-grand-hall';
// Two adjoining carve volumes: rock or wall aperture, plus the old terrace
// planter boxes directly in front of it. Existing paving remains.
export const RD_CUT_BOXES=Object.freeze([RD_PORTAL,[25.48,-4.58,29.03,26.52,-2.95,34.38]]);
export function cutRefugeRDGroup(arrays,index,pw,boxes=RD_CUT_BOXES){
 const n=arrays.position.length/4,P=arrays.position,out=[],extra=[],point=i=>[0,1,2].map(k=>pw.lo[k]+P[i*4+k]*pw.pas[k]);
 const originals=new Map();let changed=false;
 function add(v,w){
  const exact=w.findIndex(k=>k>=1-1e-8);if(exact>=0)return v[exact];
  const key=v.map((i,k)=>[i,Math.round(w[k]*1e7)]).sort((a,b)=>a[0]-b[0]).flat().join(':');
  if(originals.has(key))return originals.get(key);
  const i=n+extra.length;extra.push({v,w});originals.set(key,i);return i;
 }
 const clip=(poly,b)=>horsBoite(poly,b);
 for(let i=0;i<index.length;i+=3){
  const v=[index[i],index[i+1],index[i+2]];
  const near=boxes.filter(b=>{for(let k=0;k<3;k++){
   let lo=65535,hi=0;for(const j of v){const u=P[j*4+k];lo=Math.min(lo,u);hi=Math.max(hi,u);}
   if(pw.lo[k]+hi*pw.pas[k]<=b[k]+1e-4||pw.lo[k]+lo*pw.pas[k]>=b[k+3]-1e-4)return false;
  }return true;});
  if(!near.length){out.push(...v);continue;}
  changed=true;let polys=[v.map((j,k)=>({p:point(j),w:[+(k===0),+(k===1),+(k===2)]}))];
  for(const b of near)polys=polys.flatMap(p=>clip(p,b));
  for(const poly of polys){const ids=poly.map(({w})=>add(v,w));for(let j=1;j<ids.length-1;j++)if(ids[0]!==ids[j]&&ids[j]!==ids[j+1]&&ids[0]!==ids[j+1])out.push(ids[0],ids[j],ids[j+1]);}
 }
 if(!changed)return {arrays,index};
 if(!extra.length)return {arrays,index:index.constructor.from(out)};
 const result={};for(const [key,a] of Object.entries(arrays)){
  const s=a.length/n,d=new a.constructor((n+extra.length)*s);d.set(a);
  for(const [i,{v,w}] of extra.entries()){
   for(let c=0;c<s;c++){
    const dominant=w.indexOf(Math.max(...w));
    let val=(key==='teinte'&&c===3)?a[v[dominant]*s+c]:w.reduce((k,f,j)=>k+f*a[v[j]*s+c],0);
    if(!(a instanceof Float32Array||a instanceof Float64Array))val=Math.round(val);
    d[(n+i)*s+c]=val;
   }
  }result[key]=d;
 }
 return {arrays:result,index:(n+extra.length<65536?Uint16Array:Uint32Array).from(out)};
}
