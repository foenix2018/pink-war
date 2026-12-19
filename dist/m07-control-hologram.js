import {CONTROL_MAP_TABLE} from './m07-control-room-plan.js?v=panorama-2';
export const CONTROL_SURVEY=Object.freeze({x:1.8,z:6,metres:95});
export function m07SurveyPoint(x,z,height){
 const u=(x-CONTROL_SURVEY.x)/CONTROL_SURVEY.metres;
 const v=(z-CONTROL_SURVEY.z)/CONTROL_SURVEY.metres;
 return {u,v,h:Math.max(-2,Math.min(33,height(x,z)))};
}
function geometry(T,positions,col,indices){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 if(indices)g.setIndex(indices);
 g.computeBoundingSphere();return g;
}
export function buildM07ControlHologram(T,parent,ch,floor,centreZ,survey,{low=false}={}){
 const group=new T.Group();group.name='Table VEILLE · hologramme de la forêt des Sources';
 group.position.set(ch.x+CONTROL_MAP_TABLE.dx,floor+1.258,centreZ);parent.add(group);
 const height=survey.height,R=CONTROL_MAP_TABLE.mapRadius,range=CONTROL_SURVEY.metres;
 const n=low?38:54,rings=low?13:18,vs=[],co=[],ix=[];
 const col=new T.Color(), a=new T.Color(0x075462),b=new T.Color(0x67d2bf),deep=new T.Color(0x207ed6);
 const real=(u,v)=>[CONTROL_SURVEY.x+u*range,CONTROL_SURVEY.z+v*range];
 const sample=(u,v)=>{const [x,z]=real(u,v);return m07SurveyPoint(x,z,height).h;};
 const lift=h=>(h+2)*.012+.019;
 function point(u,v){
  const [x,z]=real(u,v),h=sample(u,v);
  const wet=survey.riverDistance(x,z)<2.7;
  const r=Math.hypot(u,v);
  col.copy(a).lerp(b,Math.min(1,Math.max(0,(h+1)*.037+(Math.sin(x*.49)*Math.sin(z*.35))*.09)));
  if(wet)col.lerp(deep,.84);
  col.multiplyScalar(1-.46*Math.max(0,(r-.82)/.18));
  vs.push(u*R,lift(h),v*R);co.push(col.r,col.g,col.b);
 }
 point(0,0);
 for(let ri=1;ri<=rings;ri++)for(let j=0;j<n;j++){
  const t=2*Math.PI*j/n,r=ri/rings,u=r*Math.cos(t),v=r*Math.sin(t);
  point(u,v);
  const a=1+(ri-1)*n+j,b=1+(ri-1)*n+(j+1)%n;
  if(ri===1)ix.push(0,b,a);else ix.push(a-n,b,a,b-n,b,a-n);
 }
 const mesh=new T.Mesh(geometry(T,vs,co,ix),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
 mesh.name='Hologramme · relief échantillonné du niveau';mesh.renderOrder=4;group.add(mesh);
 const lines=[],lc=[],current=new T.Color();
 function line(u,v,uu,vv,y,y2,rgb){
  lines.push(u*R,y,v*R,uu*R,y2,vv*R);
  current.setHex(rgb);lc.push(current.r,current.g,current.b,current.r,current.g,current.b);
 }
 // Map grid draped over the surveyed terrain.
 for(const d of [0,1])for(let a=-.84;a<=.85;a+=.14){
  const span=Math.sqrt(.94**2-a*a);
  for(let j=0;j<20;j++){
   const k=-span+2*span*j/20,k2=-span+2*span*(j+1)/20;
   const [u,v,uu,vv]=d?[a,k,a,k2]:[k,a,k2,a];
   line(u,v,uu,vv,lift(sample(u,v))+.008,lift(sample(uu,vv))+.008,0x228d97);
  }
 }
 // Overlay actual river, footpath and cave; clip at the round perimeter.
 const limit=.96;
 for(const [path,tone] of [[survey.river,0x47b7ff],[survey.route,0xb3efc4],[survey.cave,0x80e4ff]]){
  for(let i=1;i<path.length;i++){
   const p=m07SurveyPoint(...path[i-1],height),q=m07SurveyPoint(...path[i],height);
   if(Math.hypot(p.u,p.v)>limit||Math.hypot(q.u,q.v)>limit)continue;
   line(p.u,p.v,q.u,q.v,lift(p.h)+.023,lift(q.h)+.023,tone);
  }
 }
 for(const [x,z] of survey.landmarks){
  const p=m07SurveyPoint(x,z,height),{u,v}=p;
  if(Math.hypot(u,v)>limit)continue;
  const y=lift(p.h)+.019,k=.027;
  line(u,v,u,v,y,y+.12,0xffcf7c);
  line(u-k,v,u+k,v,y+.12,y+.12,0xf5c181);
  line(u,v-k,u,v+k,y+.12,y+.12,0xf5c181);
 }
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,w=(i+1)*Math.PI/32;
  line(Math.cos(t)*.966,Math.sin(t)*.966,Math.cos(w)*.966,Math.sin(w)*.966,.013,.013,0x39baca);
 }
 const grid=new T.LineSegments(geometry(T,lines,lc),new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.76,depthWrite:false,toneMapped:false}));
 grid.renderOrder=5;grid.name='Hologramme · rivière, sente et repères VEILLE';group.add(grid);
 return {group,meshTriangles:ix.length/3,draws:2,samples:vs.length/3};
}
