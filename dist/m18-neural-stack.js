import {Assembly,limb,matrix} from './geo.js';

// Fictional optical archive exhibit. Layers are physical scene volumes in
// the existing HELIX shaft, unrelated to real infrastructure operations.
export const NEURAL_STACK_LAYERS=Object.freeze([
 {y:1.75,rx:.86,rz:.63,shift:.12},
 {y:2.47,rx:1.15,rz:.755,shift:-.075},
 {y:3.18,rx:1.28,rz:.79,shift:.08},
 {y:3.88,rx:1.05,rz:.65,shift:-.05}
].map(Object.freeze));

function layeredPlate(T,profile){
 const positions=[],faces=[],uv=[];
 for(const [y,x,z,c] of profile){
  for(const [u,v] of [[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]]){
   positions.push(u,y,v);uv.push(u/(x*2)+.5,v/(z*2)+.5);
  }
 }
 for(let r=1;r<profile.length;r++)for(let i=0;i<8;i++){
  const a=(r-1)*8+i,b=(r-1)*8+(i+1)%8;faces.push(a,b,b+8,a,b+8,a+8);
 }
 const top=(profile.length-1)*8;
 for(let i=1;i<7;i++)faces.push(0,i+1,i,top,top+i,top+i+1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(faces);const out=g.toNonIndexed();g.dispose();out.computeVertexNormals();return out;
}

export function createHelixNeuralStack(T,parent,mats,feature,{compact=false}={}){
 const group=new T.Group();group.name='HELIX / empilement optique du modèle neuronal';parent.add(group);
 const kit=new Assembly(),parts=[],{x,y,z}=feature;
 const contour=new T.MeshStandardMaterial({color:0x68828d,roughness:.52,metalness:.37,emissive:0x213a46,emissiveIntensity:.39});
 const optical=new T.MeshStandardMaterial({color:0x7b9aa4,roughness:.32,metalness:.31,emissive:0x60b1cc,emissiveIntensity:.57});
 const signal=new T.MeshBasicMaterial({color:0x91dcf0,toneMapped:false});
 const gasket=new T.MeshStandardMaterial({color:0x253644,roughness:.81,metalness:.29});
 const at=(u,v,w)=>[x+u,y+v,z+w];
 const add=(g,m,p=null,rot=[0,0,0])=>{kit.add(g,m,p?matrix(p,rot):null,false);g.dispose();};
 const box=(s,p,m,rot)=>add(new T.BoxGeometry(...s),m,p,rot);
 const rod=(a,b,r,m)=>add(limb(a,b,r,r,compact?6:9),m);
 const hex=(r,h,p,m)=>add(new T.CylinderGeometry(r,r,h,6),m,p);
 add(layeredPlate(T,[[.943,1.21,.93,.20],[1.048,1.30,1.01,.22],[1.26,.98,.78,.28]]),gasket,at(0,0,0));
 add(layeredPlate(T,[[1.24,.42,.49,.11],[1.54,.48,.54,.15],[4.30,.35,.37,.11],[4.46,.33,.31,.095]]),contour,at(0,0,-.11));
 for(const side of [-1,1]){
  rod(at(side*1.10,1.10,-.62),at(side*1.40,4.14,-.61),.086,mats.steel);
  rod(at(side*1.08,1.12,-.66),at(side*1.32,4.13,-.69),.033,optical);
  for(const level of [1.32,4.16])hex(.18,.089,at(side*(level<2?1.126:1.413),level,-.64),contour);
 }
 for(const [i,p] of NEURAL_STACK_LAYERS.entries()){
  const {rx,rz,y:level,shift}=p;
  const backing=[[0,rx*.83,rz*.94,.20],[.059,rx,rz,.204],[.188,rx,rz,.212],[.235,rx*.91,rz*.92,.215]];
  add(layeredPlate(T,backing),contour,at(shift,level,0));
  add(layeredPlate(T,[[.236,rx*.82,rz*.84,.20],[.29,rx*.75,rz*.78,.198],[.32,rx*.71,rz*.72,.19]]),optical,at(shift,level,0));
  box([rx*.802,.072,.020],at(shift,level+.143,rz*.998),gasket);
  box([rx*.639,.030,.018],at(shift,level+.146,rz*1.014),signal);
  for(const side of [-1,1]){
   const u=side*rx*.74;
   box([.109,.076,.059],at(shift+u,level+.065,rz-.014),mats.steel);
   rod(at(side*(1.105+(level-1.10)*.10),level-.07,-.63),at(shift+u,level+.08,-.285),.054,contour);
   hex(.052,.031,at(shift+u,level+.247,rz*.18),mats.steel);
  }
  if(i<NEURAL_STACK_LAYERS.length-1){
   const q=NEURAL_STACK_LAYERS[i+1];
   rod(at(shift+rx*.69,level+.233,rz*.24),at(q.shift+q.rx*.69,q.y-.019,q.rz*.24),.036,optical);
   rod(at(shift-rx*.63,level+.233,-rz*.22),at(q.shift-q.rx*.63,q.y-.019,-q.rz*.22),.034,optical);
  }
 }
 for(const m of kit.build(group)){m.receiveShadow=true;parts.push(m);}
 let isolated=false;
 function setIsolated(value){
  isolated=!!value;
  optical.emissiveIntensity=isolated?.15:.57;
  signal.color.setHex(isolated?0x718493:0x91dcf0);
 }
 return {setIsolated,stats:()=>({isolated,layers:NEURAL_STACK_LAYERS.length,batches:parts.length,
  triangles:parts.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)}),
  dispose(){for(const m of parts)m.geometry.dispose();for(const m of [contour,optical,signal,gasket])m.dispose();group.removeFromParent();}
 };
}
