import {BANK_MAST} from './m07-bank-mast-mesh.js?v=1';
export const BANK_MAST_AT=Object.freeze({x:-34,z:-14});
const footX=-1.24;
export function buildM07BankMast(T,ground,material){
 const {x,z}=BANK_MAST_AT;
 const grade=ground(x,z);
 const foot=ground(x+footX,z)+.06;
 const dy=foot-grade;
 const p=[],co=[],ix=[];
 const col=new T.Color(),shade=new T.Color();
 for(const [j,[name,v,tris,rgb]] of BANK_MAST.entries()){
  const start=p.length/3, base=name.startsWith('Socle');col.setHex(rgb);
  for(const [i,[px,py,pz]] of v.entries()){
   const blend=Math.max(0,1-Math.max(0,py)/5.5);
   let y=grade+py+dy*blend;
   // Seat each lower foundation corner below its local ground height,
   // keeping a level cap for the distorted collar.
   if(base)y=py<0?Math.min(foot-.22,ground(x+px,z+pz)-.13):foot+.145;
   const streak=.95+.077*Math.sin(px*23.9+pz*18.6+j*2.2)+.052*Math.sin(py*.93+i*2.8);
   const soil=py<1.6?.12*(1-Math.max(0,py)/1.6):0;
   shade.copy(col).multiplyScalar(streak-soil);
   if(base&&py<0){shade.r*=.85;shade.g*=.85;shade.b*=.81;}
   p.push(x+px,y,z+pz);co.push(shade.r,shade.g,shade.b);
  }
  for(const f of tris)for(const i of f)ix.push(start+i);
 }
 const meshGeo=new T.BufferGeometry();
 meshGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 meshGeo.setAttribute('color',new T.Float32BufferAttribute(co,3));
 meshGeo.setIndex(ix);meshGeo.computeVertexNormals();
 const mesh=new T.Mesh(meshGeo,material);mesh.name='Rive ouest · mât de signal passif';
 return {mesh,signal:[x+2.2,grade+13.6,z,0xff2a2a]};
}
