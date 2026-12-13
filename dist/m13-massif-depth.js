import {peakField,rockRib} from './campaign-massif-sculpt.js?v=cretes-1';
import {WALLS,ROOMS,FLOORS,BRIDGES,ANNEXES,RAMPS,inside} from './m13-layout.js';

export const MASSIF_SKY='./assets/cc0-m13-env/massif-levee.webp';
export const MASSIF_RIDGES=Object.freeze([
 {x:-165,z:-116,w:58,d:31,h:36},{x:-102,z:-137,w:54,d:44,h:65},
 {x:-35,z:-151,w:80,d:39,h:82},{x:65,z:-163,w:98,d:35,h:66},
 {x:153,z:-141,w:72,d:41,h:59},{x:179,z:-89,w:35,d:31,h:39}
].map(Object.freeze));
const gauss=(v)=>Math.exp(-v*v);
const sat=v=>Math.min(1,Math.max(0,v));
const eased=v=>sat(v)**2*(3-2*sat(v));
const sculpt13=peakField(MASSIF_RIDGES.map((p,i)=>[p.x,p.z-46,p.h*1.23,p.w*.70,p.d*1.48,i%2?-.31:.53]),{seed:1310,scale:1.12,cut:.86});
export function massifRidgeGeometry(T,{low=false}={}){
 const verts=[],colors=[],indices=[],samples=[];
 const bands=[
  {segments:low?30:60,width:628,z:-212,rows:[[0,-49,0],[.18,-16,.28],[.31,1,.48],[.49,3,.74],[.64,4,.93],[.8,-8,.57],[1,-34,0]],offset:37,far:true},
  {segments:low?46:92,width:526,z:-144,rows:[[0,-48,0],[.13,-34,.11],[.21,-25,.18],[.32,-19,.31],[.43,-12,.49],[.55,-6,.68],[.63,-3,.82],[.80,-6,.90],[.91,-14,.62],[1,-34,.27]],offset:0,far:false}
 ];
 // A continuous saddle between summits replaces the max-of-peaks seams.
 for(const b of bands){
  const first=verts.length/3,step=b.segments+1;
  for(const [row,[depth,bias,gain]] of b.rows.entries())for(let i=0;i<step;i++){
   const x0=-b.width*.5+i*b.width/b.segments,x=x0+depth*(5*Math.sin(x0*.028)+2*Math.cos(x0*.062));
   const u=x0+b.offset,edge=eased((b.width*.5-Math.abs(x0))/71);
   let numerator=0,denominator=.30,yaw=0;
   for(const peak of MASSIF_RIDGES){
    const influence=gauss((u-peak.x)/(peak.w*.53));
    numerator+=influence*peak.h;denominator+=influence;yaw+=influence*(peak.z+145)*.16;
   }
   const crest=(19+numerator/denominator+
    6.4*Math.sin(u*.073+Math.sin(u*.023))+2.6*Math.sin(u*.152+depth*2))*edge;
   const folds=(3.6*Math.sin(u*.107-depth*5)+1.2*Math.sin(u*.234+depth*8))*edge*gain;
   const z=b.z-depth*(b.far?61:84)+yaw+5.9*Math.sin(x0*.035+depth*3)+2.4*Math.sin(x0*.079);
   const strata=rockRib(x,bias+crest*gain,z,1313,9);
   const y=bias+gain*(crest*.53+sculpt13(u,z+(b.far?43:-5))*.64+strata*10)+folds*.64;
   verts.push(x,y,z);samples.push({x,y,depth,far:b.far,edge,crest});
   if(row&&i<b.segments){
    const a=first+(row-1)*step+i,c=a+step;
    indices.push(a,a+1,c,a+1,c+1,c);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();
 const n=g.attributes.normal;
 const bottom=new T.Color(0x45495b),stone=new T.Color(0x636575),shade=new T.Color(0x424757),farTint=new T.Color(0x777687);
 const c=new T.Color();
 for(const [i,p] of samples.entries()){
  const normalLight=sat((-.33*n.getX(i)+.86*n.getY(i)+.33*n.getZ(i))*.7+.34);
  const ledges=.044*Math.sin(p.y*.38+p.x*.027)+.027*Math.sin(p.x*.143-p.y*.044);
  const tint=sat(.22+.39*normalLight+.25*sat((p.y+20)/82)+ledges);
  c.copy(bottom).lerp(stone,tint).lerp(shade,(1-normalLight)*.13);
  if(p.far)c.lerp(farTint,.36);
  colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
 g.userData.relief={layers:bands.length,vertices:verts.length/3,triangles:indices.length/3,draws:1};
 return g;
}

export function sculptMassifOutcrop(T,compact=false){
 const g=new T.IcosahedronGeometry(1,compact?1:2),p=g.attributes.position;
 const smooth=new Float32Array(g.attributes.normal.array);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),fault=.084*Math.sin(5.1*x+2.7*y+3.4*z),bed=.053*Math.sin(y*12.1+z*.87);
  const f=1+fault+bed;
  p.setXYZ(i,x*f+.04*y,y*f,z*f-.027*y);
 }
 g.computeVertexNormals();
 const n=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
 for(let i=0;i<n.count;i++){
  v.fromBufferAttribute(n,i);w.fromArray(smooth,i*3);
  v.lerp(w,compact?.42:.57).normalize();n.setXYZ(i,v.x,v.y,v.z);
 }
 g.computeBoundingSphere();return g;
}
export function massifFacadePlan({compact=false}={}){
 const planned=[];
 for(const o of WALLS){
  const along=o.w>o.d,span=along?o.w:o.d,n=Math.max(2,Math.ceil(span/(compact?4.65:3.2))),gap=span/n;
  for(let k=0;k<n;k++)planned.push({along,x:o.x,z:o.z,centre:(k+.5-n/2)*gap,span:gap-.26,height:o.h,half:(along?o.d:o.w)/2,wall:o.id,even:k%2===0});
 }
 return planned;
}
export function underdeckSupports(){
 const supports=[];
 for(const f of [...FLOORS,...ANNEXES]){
  const n=Math.max(2,Math.ceil(f.w/13));
  for(let i=0;i<n;i++){
   const x=f.x1+(i+.5)*f.w/n,z=f.z2,h=f.height;
   if(inside(x,z+.9))continue;
   supports.push({id:f.id,x,z,y:h,north:false});
  }
 }
 for(const f of BRIDGES.filter(f=>f.w>50)){
  for(let x=f.x1+8;x<f.x2-6;x+=12.2){
   if(FLOORS.some(a=>x>a.x1-1&&x<a.x2+1&&f.z>=a.z1-1&&f.z<=a.z2+1))continue;
   supports.push({id:f.id,x,z:f.z2,y:f.height,bridge:true});
  }
 }
 return supports;
}
export function paintMassifDepth({box,beam,inst},{compact=false}={}){
 const facades=massifFacadePlan({compact}),supports=underdeckSupports();
 let parts=0;
 const draw=(...v)=>{parts++;box(...v);},bar=(...v)=>{parts++;beam(...v);};
 for(const f of facades)for(const side of [-1,1]){
  const stain=f.wall.startsWith('archives')?'copper':f.wall.startsWith('stase')?'polymer':'ceramic';
  const face=(material,u,y,w,h,t,off=0)=>{
   const p=(f.along?f.z:f.x)+side*(f.half+t/2+off),c=f.centre+u;
   draw(f.along?f.x+c:p,8+y,f.along?p:f.z+c,f.along?w:t,h,f.along?t:w,material);
  };
  face('dark',0,1.31,f.span-.08,.055,.092);
  face(stain,0,f.height-1.42,f.span,.69,.061);
  face('steel',0,f.height-1.02,f.span,.107,.079);
  face('paint',-f.span*.42,f.height-1.53,.129,1.31,.088);
  if(f.even){
   face('rubber',0,f.height-1.41,Math.min(1.46,f.span-.2),.42,.091);
   for(const a of [-.135,0,.135])face('grate',0,f.height-1.41+a,Math.min(1.29,f.span-.3),.038,.052,.082);
  }
 }
 for(const r of ROOMS){
  for(const s of [-1,1]){
   const x=r.x+s*r.w*.22,z=r.z-r.d*.20,y=8+r.h+.91;
   draw(x,y-.22,z,3.54,.42,2.1,'dark');draw(x,y+.13,z,3.46,.33,1.96,'steel');
   for(const q of [-1,1]){
    draw(x+q*.71,y+.32,z,.84,.092,1.51,'rubber');
    for(let i=-2;i<=2;i++)draw(x+q*.71+i*.13,y+.375,z,.032,.096,1.39,'grate');
   }
  }
 }
 for(const p of supports){
  const z=p.z-.22,pier=p.bridge?1.18:1.75,y=p.y;
  draw(p.x,y-3.95,z,pier,7.15,.66,'steel');
  draw(p.x,y-1.13,z+.16,pier+1.73,.54,1.15,'dark');
  bar([p.x-pier*.75,y-3.98,z+.13],[p.x,y-1.16,z-1.53],.18,'steel');
  bar([p.x+pier*.75,y-3.98,z+.13],[p.x,y-1.16,z-1.53],.18,'steel');
  for(const side of [-1,1]){
   draw(p.x+side*.36,y-4.8,z+.306,.098,2.8,.13,'paint');
   if(!compact)draw(p.x+side*.49,y-2.59,z+.34,.15,.86,.10,'rust');
  }
  if(p.bridge){inst('rock','terrainRock',p.x,y-17,z-1.4,2.15,10.7,2.8,0,.32);parts++;}
 }
 return {facadeBays:facades.length,supports:supports.length,roofVents:ROOMS.length*2,ridges:MASSIF_RIDGES.length,parts};
}

// The distant textured sheet must fade to bedrock on all four sides.
// Otherwise a viewer below its crest sees the unsupported vertical-looking limit.
export function distantMassifHeight(x,z){
 const edge=eased((325-Math.abs(x))/68)*eased((130-Math.abs(z))/57);
 const spine=.52+.36*Math.sin(x*.022+Math.sin(z*.023)*1.3)+.12*Math.cos(x*.043-z*.021);
 const layers=4.2*Math.sin(x*.064+z*.074)*Math.cos(z*.051-x*.038)+4.8*Math.sin(z*.043);
 return -14+edge*(17+22*spine+layers*.65+sculpt13(x,z-120)*.68);
}
