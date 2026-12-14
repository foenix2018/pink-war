import {Assembly} from './geo.js';

// Keep the original route through the ten-metre opening. The frame uses
// the pre-existing crown, wall ends and the centreline at z = 32.
export function m07ExtractionGatewayPlan(court){
 const z=32,y=court.y;
 return {opening:[66,76],z,base:y+.965,anchors:[65.40,76.60],
  ridge:[[65.40,y+2.10],[66.20,y+3.58],[68.40,y+4.41],[71.52,y+4.73],[74.21,y+4.08],[76.02,y+3.28],[76.60,y+2.10]]};
}
const BEAM_DEPTH=.39,Z_EDGES=[-.47,.47];
export function southGatewayBodies(court){
 const p=m07ExtractionGatewayPlan(court),out=[];
 const put=(id,x,z,hx,hz,y,height,slope=0,over=false)=>out.push({
  id,kind:'portique sud',x,z,hx,hz,y,height,top:y+height,
  yaw:over?Math.PI/2:0,ry:0,collisionYaw:over?Math.PI/2:0,slope,
  surface:'metal',navPad:.08,serverElevated:over,shadowTerrain:true,
 });
 for(const x of p.anchors)put('m07-portique-pied-'+x,x,p.z,.305,.315,p.base,1.14);
 for(let i=1;i<p.ridge.length;i++){
  const [a,A]=p.ridge[i-1],[b,B]=p.ridge[i],mid=(a+b)*.5,h=(A+B)*.5,delta=(B-A)/(b-a);
  put('m07-portique-bac-'+i,mid,p.z,.553,(b-a)*.5,h-.097,.097,delta,true);
  for(const zOff of Z_EDGES)put('m07-portique-poutre-'+i+'-'+zOff,mid,p.z+zOff,.11,(b-a)*.5,h-BEAM_DEPTH,BEAM_DEPTH,delta,true);
 }
 return out;
}

export function buildM07ExtractionGateway(T,{court,parts,materials,low=false}){
 const p=m07ExtractionGatewayPlan(court),{metal,dark,concrete}=materials;
 const make=(name,color,metalness,roughness)=>new T.MeshStandardMaterial({name,color,metalness,roughness});
 const zinc=make('VEILLE · couvre-joints galvanisés',0x81908d,.76,.46);
 const satin=make('VEILLE · caisson acier thermo-laqué',0x445652,.57,.60);
 const flange=make('VEILLE · membrures brossées',0x657571,.67,.47);
 const lens=new T.MeshStandardMaterial({name:'VEILLE · diffuseur du passage',color:0xbdb79e,emissive:0xc2ac75,emissiveIntensity:.62,roughness:.58});
 const assembly=new Assembly(),add=(g,m)=>{assembly.add(g,m,null,false);g.dispose();};
 const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),m);
 const directedBox=(m,a,b,w,h)=>{
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);
  add(new T.BoxGeometry(dir.length(),h,w).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize())).translate(...u.add(v).multiplyScalar(.5).toArray()),m);
 };
 const cylinder=(m,x,y,z,r,depth)=>add(new T.CylinderGeometry(r,r,depth,6).rotateX(Math.PI*.5).translate(x,y,z),m);
 const quads=new Map(),addFace=(m,a,b,c,d)=>{
  if(!quads.has(m))quads.set(m,{points:[],uv:[]});const v=quads.get(m);
  for(const [x,y,z] of [a,b,c,a,c,d]){v.points.push(x,y,z);v.uv.push(x*.79,(y+z)*.79);}
 };
 // Continuous welded flanges and webs. They meet at the existing crown
 // knots, so angled segments have no daylight slit through a seam.
 const shell=(zl,zr,lo,hi,topM,wallM)=>{
  const point=([x,y],z,d)=>[x,y+d,p.z+z];
  for(let i=1;i<p.ridge.length;i++){
   const a=p.ridge[i-1],b=p.ridge[i];
   addFace(topM,point(a,zl,hi),point(a,zr,hi),point(b,zr,hi),point(b,zl,hi));
   addFace(topM,point(a,zl,lo),point(b,zl,lo),point(b,zr,lo),point(a,zr,lo));
   addFace(wallM,point(a,zl,lo),point(a,zl,hi),point(b,zl,hi),point(b,zl,lo));
   addFace(wallM,point(a,zr,lo),point(b,zr,lo),point(b,zr,hi),point(a,zr,hi));
  }
  for(const [i,q] of [[0,p.ridge[0]],[1,p.ridge.at(-1)]]){
   const v=[point(q,zl,lo),point(q,zr,lo),point(q,zr,hi),point(q,zl,hi)];
   addFace(wallM,...(i?v.slice().reverse():v));
  }
 };
 shell(-.553,.553,-.094,0,flange,satin);
 for(const z of Z_EDGES){
  shell(z-.108,z+.108,-BEAM_DEPTH,-.094,flange,satin);
  shell(z-.123,z+.123,-BEAM_DEPTH-.013,-BEAM_DEPTH-.001,zinc,flange);
 }
 for(const [m,{points,uv}] of quads){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m);
 }
 // Bolted steel splice plates at angle changes and transverse ties
 // between the two longitudinal members, not cantilevered decoration.
 for(const [i,[x,y]] of p.ridge.entries()){
  if(i===0||i===p.ridge.length-1)continue;
  for(const z of [-1,1]){
   const zz=p.z+z*.588;
   box(zinc,x,y-.248,zz,.291,.225,.035);
   for(const a of [-1,1])for(const b of [-1,1])
    cylinder(dark,x+a*.099,y-.248+b*.066,zz+z*.025,.026,.037);
  }
  box(metal,x,y-.235,p.z,.123,.166,.81);
  if(i%2===1){
   box(dark,x,y-.333,p.z,.28,.070,.49);
   box(lens,x,y-.371,p.z,.202,.023,.404);
  }
 }
 for(const [i,x] of p.anchors.entries()){
  const top=i?p.ridge.at(-1)[1]:p.ridge[0][1],h=top-p.base;
  box(concrete,x,p.base+h*.5,p.z,.604,h,.614);
  box(zinc,x,p.base+.082,p.z,.684,.164,.696);
  box(flange,x,top-.103,p.z,.648,.166,.706);
  for(const u of [-1,1])for(const v of [-1,1]){
   // Six-sided bolt head extends from the saddle, fastened above the wall.
   cylinder(dark,x+u*.200,p.base+.094,p.z+v*.367,.035,.041);
  }
  const adjacent=p.ridge[i?p.ridge.length-2:1],t=.73;
  const x1=x+(adjacent[0]-x)*t,y1=top+(adjacent[1]-top)*t;
  directedBox(flange,[x+(i?-.095:.095),top-.57,p.z-.30],[x1,y1-.337,p.z-.41],.113,.13);
  directedBox(flange,[x+(i?-.095:.095),top-.57,p.z+.30],[x1,y1-.337,p.z+.41],.113,.13);
 }
 const root=new T.Group();root.name='Centre de la Cascade / portique sud boulonné';
 assembly.build(root,{name:root.name});for(const item of assembly.items)item.geometry.dispose();
 root.traverse(o=>{if(o.isMesh){o.castShadow=!low;o.receiveShadow=true;parts.push(o);}});
 return {roofFacets:p.ridge.length-1,materials:root.children.length,anchors:p.anchors.length,
  triangles:root.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)};
}
