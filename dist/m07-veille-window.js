import {veilleSill} from './m07-veille-sill.js?v=1';

export function veilleWindowMaterials(T){
 const tint=new T.MeshStandardMaterial({name:'VEILLE | verre fumé transparent',color:0x9abad0,
  transparent:true,opacity:.27,depthWrite:false,roughness:.27,metalness:.31,envMapIntensity:1.55,
  side:T.FrontSide});
 return tint;
}

export function buildVeilleWindow(T,{q,transform,materials,glass,add,box,upper,side,i}){
 const {concrete,metal,dark}=materials;
 const l=q.x-q.w*.5,r=q.x+q.w*.5,b=q.y,t=b+q.h,inner=-1.38;
 const positions=new Map();
 function face(mat,...p){
  let a=positions.get(mat);
  if(!a)positions.set(mat,a=[]);
  for(let j=1;j<p.length-1;j++)a.push(...p[0],...p[j],...p[j+1]);
 }
 const panel=(m,x1,x2,y1,y2,z)=>face(m,[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]);
 // Lining at real depth inside the outer wall, visible behind the glazing.
 face(concrete,[l,b,0],[r,b,0],[r,b-.08,inner],[l,b-.08,inner]);
 face(concrete,[l,t,inner],[r,t,inner],[r,t,0],[l,t,0]);
 face(concrete,[l,b-.08,inner],[l,t,inner],[l,t,0],[l,b,0]);
 face(concrete,[r,b,0],[r,t,0],[r,t,inner],[r,b-.08,inner]);
 panel(concrete,l-.025,r+.025,b-.08,t,inner);
 // Common shallow interior, no opaque rectangle directly behind the pane.
 if((i+side)%3===0){
  box(q.x-q.w*.19,b+(upper?.32:.39),-.98,q.w*.29,upper?.56:.70,.24,metal).castShadow=false;
  panel(dark,q.x-q.w*.32,q.x-q.w*.10,b+.48,b+.54,-.857);
 }else{
  panel(dark,l+.19,r-.16,b+.24,b+.33,inner+.008);
 }
 const sill=veilleSill[0].map(([x,y,z])=>[q.x+x*(q.w+.2),b+y,z*.49-.13]);
 for(const f of veilleSill[1])face(metal,...f.map(j=>sill[j]));
 const z=-.292,a=l+.08,e=r-.08,c=b+.07,d=t-.07;
 panel(metal,l-.018,r+.018,b-.014,c,z+.02);
 panel(metal,l-.018,r+.018,d,t+.014,z+.02);
 panel(metal,l-.018,a,c,d,z+.02);
 panel(metal,e,r+.018,c,d,z+.02);
 if(q.variant==='glass'){
  panel(glass,a,e,c,d,z);
  panel(metal,q.x-.024,q.x+.024,c,d,z+.02);
 }else{
  face(glass,[a,c,z],[a+q.w*.41,c,z],[a+q.w*.17,c+.19,z],[a,c+.57,z]);
  face(glass,[e-q.w*.31,d,z],[e-.46,d-.38,z],[e,d-.46,z],[e,d,z]);
 }
 for(const [m,p] of positions){
  const g=new T.BufferGeometry(),uv=[];
  for(let j=0;j<p.length;j+=9){
   const dx=Math.abs(p[j+3]-p[j])+Math.abs(p[j+6]-p[j]);
   for(let k=j;k<j+9;k+=3)uv.push((dx>.05?p[k]:p[k+2])*.72,(p[k+1]+p[k+2]*.32)*.92);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  // Transparent faces share one render batch and don't cast opaque shadows.
  const mesh=add(transform(g),m);
  if(m===glass){mesh.castShadow=false;mesh.receiveShadow=false;}
 }
}
