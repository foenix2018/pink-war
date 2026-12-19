import {m07RoadFinish,m07RoadWearMask} from './m07-lisiere-asphalt.js?v=2';
import {RLH_RUNWAY_ALBEDO,applyRunwaySurface,configureRunwayTexture} from './m01-rlh-runway.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {bankSurfaceSampler} from './m07-cascade-bank.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const points=[
 [71.8,-84.95,.49],[75.0,-85.91,1.22],[78.4,-85.68,1.82],[81.3,-84.84,2.38],
 [83.7,-84.35,2.57],[86.6,-84.13,2.83],[89.0,-83.97,2.58],[92.4,-84.0,2.12],[95.7,-84.08,.72],
];
export function m07GateLane(z){
 for(let i=1;i<points.length;i++){
  const [a,x,w]=points[i-1],[b,q,v]=points[i];
  if(z>=a&&z<=b){const t=(z-a)/(b-a);return {x:mix(x,q,t),half:mix(w,v,t)};}
 }
 return null;
}
export function m07GateLaneClear(x,z){
 const p=m07GateLane(z);
 return !!p&&Math.abs(x-p.x)<p.half-.02;
}
const joints=[-87.50,-86.35,-85.03,-83.64,-82.33,-81.02];
const gateMid=-84.26;
export function gateApronEdges(x){
 const t=clamp((x-joints[0])/(joints.at(-1)-joints[0]));
 const lip=.056*Math.sin(t*21.6)+.041*Math.sin(t*43.2+.67);
 return [81.36+.14*Math.abs(2*t-1)+lip,82.48-.12*Math.abs(2*t-1)-lip*.71];
}
function gateApronMask(x,z){
 const [a,b]=gateApronEdges(x);
 const inside=Math.min(z-a,b-z,x-joints[0],joints.at(-1)-x);
 return smooth(-.29,.125,inside);
}
export function makeGateApron(T,surface){
 const meshes=[];
 for(let i=0;i<joints.length-1;i++){
  const p=[],col=[],uv=[],tri=[],rows=9,cols=8;
  const start=joints[i]+(i?.008:0),end=joints[i+1]-(i<4?.008:0);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const k=c/(cols-1),t=r/(rows-1),x=mix(start,end,k),[near,far]=gateApronEdges(x),z=mix(near,far,t);
   const exposed=smooth(.03,.29,Math.min(z-near,far-z));
   const y=surface(x,z)+.010+.015*exposed;
   p.push(x,y,z);uv.push(x*.79+z*.22,z*.81-i*.052);
   const tread=Math.exp(-((x-gateMid)**2)*.28);
   const tint=.70+.075*exposed+.12*tread+.072*Math.sin(x*4.12+z*2.88)**2-.035*Math.sin(x*12.7-z*2.0);
   col.push(tint*.94,tint*.98,tint);
   if(r&&c){const j=r*cols+c;tri.push(j-cols-1,j-1,j-cols,j-cols,j-1,j);}
  }
  meshes.push(uvBuffer(T,p,col,uv,tri));
 }
 return meshes;
}
function uvBuffer(T,pos,col,uv,indices,colorSize=3){
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',pos,3],['color',col,colorSize],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
export function m07EntryStrips(T,road,surface,{low=false}={}){
 function make(rows,cols,rowFn,projectedUV){
  const pos=[],col=[],uv=[],indices=[];
  for(let i=0;i<rows;i++){
   const t=i/(rows-1),[cx,cz,half,dx,dz]=rowFn(t);
   for(let j=0;j<cols;j++){
    const u=j/(cols-1),k=2*u-1,side=Math.abs(k),row=projectedUV?t*((low?118:160)-1):i;
    const mask=projectedUV?m07RoadWearMask(cx):0;
    const bias=.20*Math.sin(row*.47+side*7.7)+.09*Math.sin(row*.87+k*1.3)+mask*(.17+.12*Math.sin(cx*.69+1.6*k));

    const x=cx+dx*k*(half+bias*side**2),z=cz+dz*k*(half+bias*side**2);
    const recess=projectedUV?0:gateApronMask(x,z)*.037;
    const y=surface(x,z)+(projectedUV?.018:.034)-.044*side**6-recess;
    pos.push(x,y,z);
    if(projectedUV){
     // Use the original albedo; move continuous UVs gradually through the 30 m repair.
     uv.push(x*.984+z*.178+mask*.55*Math.sin(x*.50),z*.984-x*.178+mask*.43*Math.cos(x*.44));
    }else uv.push(u,t);
    const grain=.86+.19*Math.sin(x*.78+z*.79)**2+.08*Math.sin(z*1.28-x*.52)**2;
    const rut=Math.exp(-((side-.42)**2)*44)*.14;const tone=grain-rut-side*.11;
    if(projectedUV)col.push(...m07RoadFinish(x,z,k,tone));
    else col.push(tone*.90,tone*.94,tone*.93,1-gateApronMask(x,z));
    if(i&&j){const q=i*cols+j;indices.push(q-cols-1,q-1,q-cols,q-cols,q-1,q);}
   }
  }
  return uvBuffer(T,pos,col,uv,indices,4);
 }
 const route=(t)=>{
  const n=road.length-1,seg=Math.min(n-1,Math.floor(t*n)),f=t*n-seg,a=road[seg],b=road[seg+1];
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  // x begins outside the playable border; crop to an authored turnout boundary.
  return [mix(a[0],b[0],f),mix(a[1],b[1],f),2.26+.26*Math.sin(t*37.8),dz/l,-dx/l];
 };
 const path=(t)=>{
  const z=mix(points[0][0],points.at(-1)[0],t),p=m07GateLane(z);
  return [p.x,z,p.half,1,0];
 };
 return {road:make(low?103:143,low?7:9,route,true),path:make(low?80:108,9,path,false)};
}
export function buildM07AegisEntry(T,scene,road,terrain,{low=false,loader=new T.TextureLoader(),micro=null}={}){
 const surface=bankSurfaceSampler(terrain),strips=m07EntryStrips(T,road,surface,{low});
 const asphalt=new T.MeshStandardMaterial({name:'AEGIS · route bitumée grise et usée',color:0x9ca49f,roughness:.93,vertexColors:true,side:T.DoubleSide,transparent:true,alphaTest:.02});
 const trail=new T.MeshStandardMaterial({name:'AEGIS · piste terre et granulats',color:0x9a8f7e,vertexColors:true,transparent:true,opacity:.91,alphaTest:.03,depthWrite:false,roughness:1});
 const concrete=new T.MeshStandardMaterial({name:'AEGIS · pieds de poteaux',color:0x737d80,roughness:.93});
 const apron=new T.MeshStandardMaterial({name:'AEGIS · seuil affleurant en béton patiné',color:0xcbcfd2,vertexColors:true,roughness:.95,envMapIntensity:.12});
 const metal=new T.MeshStandardMaterial({name:'AEGIS · caniveaux en acier patiné',color:0x495657,metalness:.70,roughness:.69});
 const trench=new T.MeshStandardMaterial({name:'AEGIS · intérieur du caniveau',color:0x232e2e,roughness:1});
 const group=new T.Group();group.name='Lisière · chaussée et drainage du portail AEGIS';scene.add(group);
 const batches=new Map(),add=(mat,g)=>{if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(g);};
 const box=(mat,x,y,z,w,h,d)=>add(mat,new T.BoxGeometry(w,h,d).translate(x,y,z));
 const openings=[];
 for(const g of makeGateApron(T,surface))add(apron,g);
 for(const x of [-88,-80.5]){
  const y=surface(x,82);
  box(concrete,x,y-.016,82,.61,.12,.58);box(metal,x,y+.054,82,.47,.029,.47);
  for(const i of [-.19,.19])for(const j of [-.19,.19]){
   add(metal,new T.CylinderGeometry(.026,.030,.049,6).translate(x+i,y+.077,82+j));
  }
 }
 for(const x of [-87.36,-81.24]){
  for(let i=0;i<4;i++){
   const z=83.15+i*.79,s=surface(x,z),w=.33;
   openings.push({x,z,top:s+.031});
   box(trench,x,s-.045,z,w,.071,.77);
   for(const side of [-1,1])box(metal,x+side*.151,s+.012,z,.027,.049,.79);
   for(let j=0;j<8;j++){
    const k=z-.342+j*.097,m=surface(x,k);
    box(metal,x,m+.011,k,.30,.039,.037);
   }
  }
 }
 const meshes=[];
 const hard=new T.Mesh(strips.road,asphalt),soft=new T.Mesh(strips.path,trail);
 hard.name='AEGIS · chaussée continue';soft.name='AEGIS · piste fondue vers la forêt';
 for(const m of [hard,soft]){m.receiveShadow=true;meshes.push(m);group.add(m);}
 function load(mat,key,path,srgb=false,repeat=1){
  return new Promise(resolve=>loader.load(path,t=>{
   t.wrapS=t.wrapT=repeat>1?T.RepeatWrapping:T.ClampToEdgeWrapping;
   t.repeat.setScalar(repeat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=low?3:6;
   mat[key]=t;mat.needsUpdate=true;resolve(true);
  },undefined,()=>resolve(false)));
 }
 const ready=Promise.all([
  new Promise(resolve=>loader.load('./assets/'+RLH_RUNWAY_ALBEDO,t=>{configureRunwayTexture(T,t,1,{low});applyRunwaySurface(asphalt,t);if(micro){asphalt.normalMap=micro;asphalt.normalScale.set(.21,.21);}resolve(true);},undefined,()=>resolve(false))),
  load(trail,'map','./assets/m07-cascade-trail/schiste-humus.webp',true),
  load(apron,'map','./assets/m07-aegis-threshold/beton-gris-patine.webp',true,1.001)
 ]);
 for(const [mat,list] of batches){
  const g=mergeGeometries(list);for(const q of list)q.dispose();
  if(!g)continue;
  const m=new T.Mesh(g,mat);m.name=mat.name;m.receiveShadow=true;group.add(m);meshes.push(m);
 }
 return {group,hard,soft,openings,ready,stats:{drains:openings.length,thresholdPanels:5,batches:meshes.length,
   triangles:meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)}};
}
