import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';

export const ENTRY76=Object.freeze({
 clearX:Object.freeze([25.40,30.48]),
 features:Object.freeze(['plaques du seuil',
 'joints du linoléum','plinthes','parements lavables','gaines et coffret','portiques du plafond','balises de rive'])
});
const RADIO_VERTICES=Object.freeze({mesh_0:96,mesh_2:480,mesh_3:138,mesh_18:96});
export function removeAnnexRadioV77(T,root){
 // The original asset bakes this radio into four different material meshes.
 // Remove its complete faces; keep the two door nodes and the rest of each batch.
 root.updateMatrixWorld(true);
 const plans=[],p=new T.Vector3();
 root.traverse(o=>{
  const count=RADIO_VERTICES[o.name];
  if(!o.isMesh||!count||Array.isArray(o.material))return;
  const g=o.geometry,a=g.attributes.position,selection=new Set();
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
   if(p.x>=27.18&&p.x<=28.12&&p.y>=.70&&p.y<=2.63&&p.z>=-48.81&&p.z<=-48.36)selection.add(i);
  }
  if(selection.size!==count)return;
  const index=g.index,limit=index?.count??a.count,kept=[];
  let triangles=0;
  for(let i=0;i<limit;i+=3){
   const f=[0,1,2].map(j=>index?index.getX(i+j):i+j);
   const n=f.filter(v=>selection.has(v)).length;
   if(n===0)kept.push(...f);
   else if(n===3)triangles++;
   else return;
  }
  if(triangles)plans.push({o,kept,triangles});
 });
 if(plans.length!==Object.keys(RADIO_VERTICES).length)return {removed:false,vertices:0,triangles:0};
 for(const {o,kept} of plans){
  if(!kept.length){o.removeFromParent();continue;}
  o.geometry.setIndex(kept);
 }
 return {removed:true,vertices:Object.values(RADIO_VERTICES).reduce((a,b)=>a+b,0),triangles:plans.reduce((a,b)=>a+b.triangles,0)};
}
function factory(T,source,low,name){
 const root=new T.Group();root.name=name;
 const mats=[
  new T.MeshStandardMaterial({name:'Gris mat jointé · entrée',vertexColors:true,roughness:.88,metalness:.035}),
  new T.MeshStandardMaterial({name:'Tôle peinte · entrée',vertexColors:true,roughness:.74,metalness:.19}),
  new T.MeshStandardMaterial({name:'Acier satiné · entrée',vertexColors:true,roughness:.58,metalness:.45}),
  new T.MeshStandardMaterial({name:'Balise · entrée',vertexColors:true,roughness:.58,emissive:0x96bebc,emissiveIntensity:.28})
 ];
 const bins=[[],[],[],[]],packing=[];
 let seed=76201;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function add(k,c,g,s=1){
  if(g.index){const a=g;g=a.toNonIndexed();a.dispose();}
  const rgb=new T.Color(c).multiplyScalar(.92+rand()*.16),a=g.attributes.position,uv=g.attributes.uv,v=new Float32Array(a.count*3),u0=rand(),v0=rand();
  for(let i=0;i<a.count;i++){
   const l=.94+.043*Math.sin(a.getX(i)*8.6+a.getZ(i)*13.2)+.026*Math.cos(a.getY(i)*5.5-a.getZ(i)*9.1);
   v.set([rgb.r*l,rgb.g*l,rgb.b*l],3*i);
   uv.setXY(i,u0+uv.getX(i)*s,v0+uv.getY(i)*s);
  }
  bins[k].push({g,v});
 }
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(w,h,d,.31)*.84);
 const floor=(k,c,x,y,z,w,d)=>add(k,c,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),Math.max(w,d)*.78);
 const tube=(k,c,p,r,n=10)=>{for(let i=1;i<p.length;i++)add(k,c,limb(p[i-1],p[i],r,r,low?Math.min(n,8):n));};
 function finish(){
  for(const [i,parts] of bins.entries()){
   if(!parts.length)continue;
   const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
   let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
   g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=i<3;root.add(mesh);
  }
  let maps=false;
  const ready=source?.ready?.then(ok=>{
   for(let i=0;i<3;i++){
    const a=source.materials?.[i];if(!a)continue;
    mats[i].map=a.map;mats[i].normalMap=a.normalMap;mats[i].normalScale.setScalar(i===0?.37:.52);mats[i].needsUpdate=true;
   }
   return maps=!!ok&&mats.slice(0,3).every(m=>m.map&&m.normalMap);
  })??Promise.resolve(false);
  return {root,ready,stats:()=>({maps,packing,visible:root.visible,draws:root.children.length})};
 }
 return {root,add,box,floor,tube,finish};
}
const steel=0x758189,zinc=0xa7b0b3,shadow=0x41494e,seal=0x343c42;
export function makeM01AnnexEntryV76(T,{source,low=false}={}){
 const b=factory(T,source,low,'Annexe 05 · vestibule intérieur');
 const {box,floor,tube,add,root}=b;
 // Single-width strips in the existing floor, matching a resilient hospital floor.
 for(const [a,c,z0,z1,col] of [
  [25.27,26.66,-50.51,-50.04,0x899aa4],[26.68,29.24,-50.51,-50.04,0x81949f],[29.26,30.66,-50.51,-50.04,0x8d9ea7],
  [25.27,26.40,-53.285,-50.54,0x748b97],[26.416,29.65,-53.285,-50.54,0x8f9fa8],[29.67,30.65,-53.285,-50.54,0x778c98]
 ])floor(0,col,(a+c)/2,.043,(z0+z1)/2,c-a,z1-z0);
 // Bolted joins and cleaning-safe transition strip.
 for(const z of [-50.525,-53.285]){
  box(2,steel,27.965,.046,z,5.393,.009,.067);
  for(const x of [25.54,26.34,27.15,27.96,28.76,29.58,30.39])
   tube(2,zinc,[[x,.052,z],[x,.055,z]],.009,6);
 }
 // Measured inside wall surfaces: x=25.155 and x≈30.72. No obstruction in 5 m aisle.
 for(const [x,side] of [[25.176,1],[30.70,-1]]){
  box(1,shadow,x,.116,-51.429,.043,.144,2.77);
  box(2,steel,x,.200,-51.429,.054,.030,2.77);
  for(const [a,c] of [[-52.72,-51.83],[-51.809,-50.9],[-50.882,-50.08]]){
   const z=(a+c)*.5;
   add(1,0x8faaa9,new T.PlaneGeometry(c-a,1.32).rotateY(side*Math.PI/2).translate(x+side*.025,.899,z),1.08);
   box(2,steel,x+side*.018,1.579,z,.063,.029,c-a);
   for(const zv of [a+.040,c-.040])tube(2,zinc,[[x+side*.029,.299,zv],[x+side*.043,.299,zv]],.010,6);
  }
  for(const z of [-50.69,-52.21]){
   box(2,shadow,x+side*.021,.481,z,.089,.215,.129);
   box(3,0xa0c0bd,x+side*.069,.488,z,.015,.068,.071);
  }
 }
 // Interior electrical run tied to an existing masonry face rather than hanging in the aisle.
 box(1,steel,25.253,2.128,-51.215,.155,.38,.298);
 box(2,shadow,25.34,2.13,-51.215,.042,.315,.255);
 for(const z of [-51.313,-51.112])for(const y of [2.002,2.262])tube(2,zinc,[[25.365,y,z],[25.379,y,z]],.012,8);
 for(const [off,c] of [[0,zinc],[.057,shadow]]){
  tube(2,c,[[25.267,2.308,-51.252+off],[25.267,2.535,-51.252+off],[25.278,2.619,-51.319+off],[25.287,2.622,-52.785]],.019);
 }
 for(const z of [-51.52,-52.15,-52.64])box(2,steel,25.25,2.623,z,.118,.075,.047);
 // Short exposed ceiling edge along the walls; keeps the original skylight
 // and interior lighting, and leaves headroom in the moving door line.
 for(const z of [-50.68,-51.689,-52.686]){
  for(const [x,side] of [[25.223,1],[30.65,-1]]){
   box(2,shadow,x,3.027,z,.11,.14,.18);
   box(1,steel,x+side*.231,3.082,z,.488,.083,.086);
   box(2,zinc,x+side*.42,3.091,z,.087,.110,.104);
  }
 }
 const model=b.finish();
 return {...model,update(x,z){root.visible=x>21.2&&x<34.9&&z<-46.1&&z>-59.15;}};
}
