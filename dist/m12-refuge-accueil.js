import {SOUTH_PORTAL as P,m12ShellPoint} from './m12-refuge-shell-plan.js';

const at=(u,h,v)=>m12ShellPoint(P,u,h,v);
const palette={
 zinc:[0x718082,.65,.38,0x283334,.12],
 graphite:[0x242c32,.83,.26,0x18202a,.08],
 lining:[0x7d7770,.86,.12,0x665a54,.09],
 ivory:[0xffead5,.48,.12,0xffcb95,.98],
 signal:[0xb26690,.57,.10,0xdf7eab,.51],
};
const block=(material,u,h,v,w,t,d)=>({material,at:at(u,h,v),w,t,d});
const canopy=block('graphite',0,7.23,2.50,10.66,.35,2.88);
export const M12_RECEPTION_RAIN_ROOF=Object.freeze({x:canopy.at[0],y:canopy.at[1]+canopy.t*.5,z:canopy.at[2],hx:canopy.w*.5,hz:canopy.d*.5});
export function m12ReceptionPlan({compact=false}={}){
 const blocks=[],lamps=[],attachments=[],outcrops=[];
 const B=(...data)=>blocks.push(block(...data));
 // A 2.8 m cantilever is hung from the reinforced portal head. Its underside
 // stays above the middle of the original arch (6.72 m clear).
 blocks.push(canopy);
 for(const side of [-1,1]){
  B('zinc',side*4.91,7.04,2.50,.34,.19,2.90);
  B('graphite',side*5.15,7.34,1.96,.29,.76,1.88);
  attachments.push([at(side*5.11,7.73,1.05),at(side*5.11,7.34,3.54)]);
  B('signal',side*4.69,7.01,2.64,.045,.04,1.84);
  // Side service profiles are outboard of the full portal aperture.
  B('graphite',side*7.58,2.37,1.32,.42,4.40,.25);
  B('zinc',side*7.58,2.56,1.46,.24,3.99,.052);
  B('signal',side*7.58,1.64,1.492,.033,.78,.024);
  B('graphite',side*8.01,.18,2.25,.78,.35,.74);
  B('ivory',side*8.01,.34,2.43,.47,.03,.24);
  lamps.push({at:at(side*6.86,3.54,2.64),color:side===1?0xffbe83:0xffd0a1,energy:94,range:13.6});
  // Integrated flush drain in the marginal strip, entirely off the door axis.
  B('graphite',side*4.14,.013,4.90,.32,.022,2.46);
  for(let k=0;k<(compact?9:15);k++){
   const n=compact?9:15;
   B('zinc',side*4.14,.026,3.76+k*2.28/(n-1),.259,.012,.046);
  }
  outcrops.push({side,origin:at(side*9.36,0,2.52)});
 }
 for(const v of [1.50,2.34,3.17]){
  B('zinc',0,7.049,v,9.85,.13,.14);
  for(const u of [-2.72,2.72]){
   B('lining',u,6.989,v,2.92,.17,.41);
   B('ivory',u,6.896,v,2.57,.026,.29);
  }
 }
 return {blocks,lamps,attachments,outcrops};
}
function spur(T,side,[x,y,z]){
 const footprint=side<0?[[-.88,-1.74],[.09,-2.14],[1.17,-1.45],[1.19,-.22],[.72,.91],[-.13,1.13],[-.74,.96],[-1.29,.19]]:[[-.98,-1.10],[.10,-1.76],[.91,-1.54],[1.27,-.67],[.82,.53],[.30,1.65],[-.69,1.31],[-1.06,0]];
 const rows=[[-4.3,1.24,0],[.22,1.06,.02],[1.41,.94,.13],[2.33,.79,.22],[side<0?2.91:2.68,.64,.27]];
 const out=[],uv=[],ix=[],n=footprint.length;
 function p(a,b,c){out.push(a,b,c);uv.push((a+c*.7)/3,b/3);}
 for(const [j,[height,width,lean]] of rows.entries())for(const [k,[u,v]] of footprint.entries()){
  const dip=j?Math.cos(k*Math.PI/4+side*.81)*(.18+.082*j)+.12*Math.sin(k*2.35-side*.51):0;
  p(x+side*(u*width+lean),y+height+dip,z+v*(width+.04*j)+lean*1.07);
  if(j){
   const b=j*n+k,c=j*n+(k+1)%n,a=b-n,d=c-n;
   ix.push(a,b,d,b,c,d);
  }
 }
 const end=out.length/3;p(x+side*.21,y+(side<0?2.99:2.73),z+.21);
 for(let i=0;i<n;i++)ix.push(end,4*n+(i+1)%n,4*n+i);
 if(side<0)for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
export function attachM12Reception(T,group,{box,beam,light,mats},{compact=false}={}){
 const plan=m12ReceptionPlan({compact}),owned=[],stone=[];
 for(const [key,[color,roughness,metalness,emissive,emissiveIntensity]] of Object.entries(palette)){
  const material=new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity,
   map:key==='zinc'?mats.steel.map:key==='lining'?mats.concrete.map:null});
  const name='m12Accueil_'+key;mats[name]=material;owned.push(material);
 }
 for(const b of plan.blocks)box(...b.at,b.w,b.t,b.d,'m12Accueil_'+b.material);
 for(const [a,b] of plan.attachments)beam(a,b,.136,'m12Accueil_zinc');
 for(const l of plan.lamps)light(...l.at,l.color,l.energy,l.range);
 if(mats.rock)for(const o of plan.outcrops){
  const g=spur(T,o.side,o.origin),mesh=new T.Mesh(g,mats.rock);mesh.name='AEGIS / roche apparente au portail';
  mesh.receiveShadow=true;group.add(mesh);stone.push(mesh);
 }
 return {panels:plan.blocks.length,outcrops:stone.length,dispose(){for(const m of stone){m.geometry.dispose();m.removeFromParent();}owned.forEach(m=>m.dispose());}};
}
