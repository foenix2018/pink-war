import {attachCavePhotoMaterials,buildM21CavePortal} from './m21-cave-portal.js?v=1';
import {buildM21CaveLandscape} from './m21-cave-landscape.js?v=1';
import {buildCaveRoughs,caveRockSolids} from './m21-cave-roughs.js?v=2';
/** Les Sables muets: bent upper escape grotto. The floor and render share a section plan. */
const sections=Object.freeze([
 [60.90,0,14.6,1.63],[63.25,.05,14.6,1.83],[65.3,.68,14.56,2.13],
 [68.2,2.44,14.18,2.39],[71.4,3.78,13.66,2.32],[74.4,3.3,13.24,2.23],
 [76.9,1.9,12.88,2.28],[79.4,.42,12.55,2.47],[82.4,-.52,12.31,2.59],
 [84.9,-.9,12.23,3.56],[87,-1.05,12.22,4.27],[89,-1.12,12.25,4.39],
].map(Object.freeze));
const eps=1e-6,lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=(n)=>{let a=Math.imul(n+811,0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967295;};
export const M21_UPPER_CAVE_START=Object.freeze({x:0,z:60.9,y:14.6});
export const M21_UPPER_CAVE_EXIT=Object.freeze({x:-1.043,z:86.9,y:12.22048});
export const M21_UPPER_CAVE_ROUTE=sections;
function section(z){
 if(z<sections[0][0]-eps||z>sections.at(-1)[0]+eps)return null;
 let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;
 const a=sections[i-1],b=sections[i],t=clamp((z-a[0])/(b[0]-a[0]),0,1);
 return [z,lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(a[3],b[3],t)];
}
export function m21UpperCaveFloor(x,z){
 const p=section(z);
 return p&&Math.abs(x-p[1])<=p[3]+.36?p[2]:null;
}
export function m21UpperCaveHeights(x,z){
 const y=m21UpperCaveFloor(x,z);
 return y==null?[]:[y];
}
function sweepCollider(a,b,r,low,high,kind){
 const dx=b[0]-a[0],dz=b[1]-a[1];
 return {x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,hx:r,hz:Math.hypot(dx,dz)*.5+.09,
  collisionYaw:Math.atan2(dx,dz),baseY:low,y:low,height:high-low,kind};
}
export function m21UpperCaveSolids(){
 const result=[];
 for(let i=1;i<sections.length;i++){
  const [za,xa,ya,wa]=sections[i-1],[zb,xb,yb,wb]=sections[i];
  for(const s of [-1,1]){
   const y0=Math.min(ya,yb)-.23,ht=za>83.5?1.12:4.05;
   result.push(sweepCollider([xa+s*(wa+.18),za],[xb+s*(wb+.18),zb],.19,y0,Math.max(ya,yb)+ht,
    za>83.5?'grotte-balustrade':'grotte-paroi'));
  }
  if(za<82.4){
   // Aerial collision high above the corridor; does not clip the 2.8 m opening.
   const under=Math.max(ya,yb)+2.87;
   result.push(sweepCollider([xa,za],[xb,zb],Math.max(wa,wb)+.36,under,under+.66,'grotte-voute'));
  }
 }
 const [z,x,y,w]=sections.at(-1);
 result.push({x,z:z-.02,hx:w+.3,hz:.11,y,baseY:y,height:1.04,kind:'grotte-balustrade-finale'});
 return [...result,...caveRockSolids(section)];
}
function makeTexture(T,low=false){
 const N=low?64:128,buf=new Uint8Array(N*N*4),TAU=Math.PI*2;
 // Seamless ripples cut through layered stone; tight quartz lines are separated by broad,
 // lower-contrast bedding. High-frequency grain is deliberately diffuse, not charcoal speckle.
 const field=(x,y,n)=>{
  const X=x*n,Y=y*n,i=Math.floor(X),j=Math.floor(Y),
   tx=X-i,ty=Y-j,fx=tx*tx*(3-2*tx),fy=ty*ty*(3-2*ty);
  const h=(a,b)=>hash(((a+n)%n)*239+((b+n)%n)*1051+n*79);
  return lerp(lerp(h(i,j),h(i+1,j),fx),lerp(h(i,j+1),h(i+1,j+1),fx),fy);
 };
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const p=(y*N+x)*4,v=y/N,u=x/N;
  const warp=.058*Math.sin(u*TAU)+.023*Math.sin((u+2*v)*TAU)+.096*(field(u,v,4)-.5);
  const n=6*(v+warp),ridge=.5+.5*Math.sin(n*TAU),bed=.5+.5*Math.cos((n*.5-.13)*TAU);
  const fracture=.67+.66*field(u,v,7),seams=Math.pow(ridge,16)*17*fracture,quartz=Math.pow(1-ridge,29)*22*fracture;
  const fine=22*(hash(y*N+x+119)-.5)+15*(field(u,v,31)-.5);
  const c=Math.floor(153+bed*8+32*(field(u,v,6)-.5)+25*(field(u,v,15)-.5)+fine+quartz-seams);
  buf.set([c,c-2,c-5,255],p);
 }
 const t=new T.DataTexture(buf,N,N,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.name='Grès fracturé · litage, grain et quartz';
 return t;
}
const drawBuffer=()=>({p:[],c:[],u:[],i:[]});
function vertex(b,x,y,z,c,u,v){
 b.p.push(x,y,z);b.c.push(...c);b.u.push(u,v);return b.p.length/3-1;
}
function addMesh(T,parent,b,mat,name){
 const g=new T.BufferGeometry();
 for(const [key,a,size] of [['position',b.p,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,size));
 g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new T.Mesh(g,mat);o.name=name;parent.add(o);return o;
}
function hue(pct,tone,roof=false){
 return [lerp(.088,.77,pct)*tone,lerp(.098,.66,pct)*tone,lerp(.123,.52,pct)*tone].map(c=>roof?c*.86:c);
}
const bright=z=>Math.pow(clamp((z-76.6)/9.3,0,1),1.25);
const strata=(z,y)=>.72+.21*(.5+.5*Math.sin(y*12.7+z*.91+Math.sin(z*1.41)))+.12*(.5+.5*Math.sin(y*23.6-z*.66));
export function buildM21UpperCave(T,scene,{low=false}={}){
 const group=new T.Group();group.name='M21 · Grotte supérieure et belvédère extérieur';scene.add(group);
 const stone=makeTexture(T,low),stoneMaterial=new T.MeshBasicMaterial({map:stone,vertexColors:true,side:T.DoubleSide});
 const sectionsZ=[...new Set(sections.flatMap(([z],i)=>i===0?[z]:[
  lerp(sections[i-1][0],z,.34+hash(i*243)*.29),z,
 ]))].sort((a,b)=>a-b);
 const tunnel=drawBuffer(),arch=low?8:12,nf=low?3:6;
 let previous=null,previousWalls=null;
 for(const [ri,z] of sectionsZ.entries()){
  const [,cx,y,w]=section(z),pct=bright(z),fade=clamp((84.5-z)/2.7,0,1),roofTop=lerp(2.78,3.8,clamp((z-61)/4.5,0,1));
  const ring=[],walls=[];
  for(let k=0;k<=nf;k++){
   const offset=2*k/nf-1,x=cx+offset*(w+.09),side=Math.abs(offset);
   const ripple=(ri===0?0:side**4*(.033*Math.sin(z*1.89+offset)+.029*hash(ri*27+k*63)));
   const grit=.81+.12*hash(ri*217+k*29)+.095*Math.sin(x*1.81+z*.79);
   ring.push(vertex(tunnel,x,y+ripple,z,hue(pct,grit),x*.235+.095*Math.sin(z*.49),z*.267+.07*Math.cos(x*.74)));
  }
  // Wall UVs meet the ground at a deliberate seam and never stretch the floor coordinates up the shoulder.
  walls.push(vertex(tunnel,cx+w+.09,y,z,hue(pct,.86,true),z*.296+.05*Math.sin(z*.2),y*.55+(cx+w+.09)*.06));
  for(let j=1;j<=arch;j++){
   const a=j===arch?Math.PI:(j-1)/(arch-2)*Math.PI,s=Math.cos(a),v=Math.sin(a);
   const sh=ri===0?0:(hash(ri*911+j*127)-.35)*.38;
   const ledge=ri===0?0:.18*Math.sin(z*.9+j*.63)+.11*Math.sin(z*1.54-j*.65)+.21*Math.pow(Math.sin(j*1.69+z*.42),5);
   const width=w+.11+sh*.35+Math.max(0,ledge)*.49;
   const shoulder=1.48+(.08+.17*Math.sin(z*.68+j))*clamp((z-61)/2,0,1);
   const archY=j===arch?0:shoulder+(roofTop-shoulder)*v**.86;
   const split=lerp(0,.39,clamp((z-65)/9,0,1))*Math.sin(z*.73)*v;
   const x=cx+s*width+split,y2=y+archY+v*(sh+ledge*.85);
   const fresnel=.80+.22*(.5+.5*Math.sin(z*1.38+j*.53))+.12*(hash(ri*233+j*163)-.5);
   walls.push(vertex(tunnel,x,y2,z,hue(pct,strata(z,y2)*fresnel,true),z*.296+.05*Math.sin(j*.52+z*.2),y2*.55+x*.06));

  }
  if(previous){
   for(let j=0;j<nf;j++){
    const a=previous[j],b=previous[j+1],c=ring[j+1],d=ring[j];
    tunnel.i.push(a,b,d,b,c,d);
   }
   if(z<=82.4)for(let j=0;j<arch;j++){
    const a=previousWalls[j],b=previousWalls[j+1],c=walls[j+1],d=walls[j];
    if(fade>.22||j<=3||j>=arch-3)tunnel.i.push(a,b,d,b,c,d);
   }
  }
  previous=ring;previousWalls=walls;
 }
 addMesh(T,group,tunnel,stoneMaterial,'Schiste facetté · voûte, sol et parois');
 const outside=drawBuffer();
 // Thick, terraced rock banks. Endpoints share their feet, while each higher
 // bed wanders independently in X and height; they read as escarpment, not ramps.
 const cutZ=low?[81.8,84.8,87.6,91.3]:[81.8,83.2,84.8,86.2,87.6,89.4,91.3];
 for(const side of [-1,1]){
  let back=null;
  for(const [j,z] of cutZ.entries()){
   const [,x,y,w]=section(clamp(z,60.9,89)),row=[];
   const swell=1+.38*Math.sin(z*.98+side);
   for(const [k,[dx,h]] of [[.08,0],[.37,.74],[.21,1.31],[.92,1.87],[1.02,2.1],[1.15,3.25],[2.12,3.55],[2.40,4.6]].entries()){
    const X=x+side*(w+dx*swell+(k>0?.11*hash(j*713+k*49+side):0));
    const Y=y+h*(1+.18*Math.sin(z*1.04+side))+(.16*(hash(j*133+k*97)-.5))*(k>0);
    row.push(vertex(outside,X,Y,z,hue(bright(z),strata(z,Y)*(.75+.17*hash(j*739+k*73))),z*.25+side*.12,Y*.47));
   }
   if(back)for(let k=1;k<row.length;k++)outside.i.push(back[k-1],row[k-1],row[k],back[k-1],row[k],back[k]);
   back=row;
  }
 }
 const exteriorMaterial=stoneMaterial.clone();
 const ready=attachCavePhotoMaterials(T,stoneMaterial,exteriorMaterial,low);
 const roughs=buildCaveRoughs(T,group,{section,stone,light:bright,low,rockMaterial:stoneMaterial});
 addMesh(T,group,outside,exteriorMaterial,'Lèvres du ravin · pierre et poussière');
 const portal=buildM21CavePortal(T,exteriorMaterial,{section,low});
 group.add(portal.mesh);
 const landscape=buildM21CaveLandscape(T,{exteriorMaterial},{low});
 group.add(landscape.group);
 const profile=[],glow=[], push=(list,x,y,z,w,h,d,angle=0)=>list.push([x,y,z,w,h,d,angle]);
 // Sparse guide lights and joints; keep the wet rock visibly distinct from service hardware.
 for(const z of [62.25,65.35,68.65,72.05,76.4,79.7]){
  const [,x,y,w]=section(z);
  const s=z<72?1:-1;const X=x+s*(w-.10);
  push(profile,X,y+.39,z,.20,.31,.36);
  push(glow,X-s*.108,y+.40,z,.035,.15,.23);
 }
 const [endZ,endX,endY,endW]=sections.at(-1);
 for(let i=0;i<=6;i++){
  const x=endX-endW+i*endW/3;
  push(profile,x,endY+.48,endZ-.02,.088,.98,.088);
 }
 for(const y of [.48,.99])push(profile,endX,endY+y,endZ-.02,endW*2+.09,.07,.09);
 for(const s of [-1,1])for(const z of [84.7,85.9,87.2,88.72]){
  const [,x,y,w]=section(z);push(profile,x+s*(w+.07),y+.49,z,.085,1,.085);
  if(z!==88.72)push(glow,x+s*(w+.06),y+.35,z,.084,.085,.081);
 }
 for(const side of [-1,1])for(const [za,zb] of [[84.7,85.9],[85.9,87.2],[87.2,88.98]]){
  const [,xa,ya,wa]=section(za),[,xb,yb,wb]=section(zb),x0=xa+side*(wa+.10),x1=xb+side*(wb+.10);
  const midX=(x0+x1)*.5,midY=(ya+yb)*.5,midZ=(za+zb)*.5,dx=x1-x0,dz=zb-za;
  for(const yy of [.47,.97])push(profile,midX,midY+yy,midZ,.069,.061,Math.hypot(dx,dz)+.12,Math.atan2(dx,dz));
 }
 const tint=new T.MeshBasicMaterial({color:0x394147});
 const chalk=new T.MeshBasicMaterial({color:0xc2d7e5});
 const cube=new T.BoxGeometry(1,1,1),trans=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),s=new T.Vector3();
 for(const [rows,mat,name] of [[profile,tint,'Profilés de sécurité et boîtiers guide'],[glow,chalk,'Balises de sortie blanc froid']]){
  const o=new T.InstancedMesh(cube,mat,rows.length);
  for(const [i,[x,y,z,w,h,d,angle]] of rows.entries())o.setMatrixAt(i,trans.compose(p.set(x,y,z),q.setFromAxisAngle(up,angle),s.set(w,h,d)));
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.name=name;group.add(o);
 }
 return {group,ready,solids:m21UpperCaveSolids(),sandUnder:roughs.sandUnder,stats:{batches:group.children.length-1+landscape.drawCalls,tris:
  (tunnel.i.length+outside.i.length)/3+portal.triangles+landscape.triangles+12*(profile.length+glow.length)+roughs.triangles,
  textures:3+landscape.textures,portalTriangles:portal.triangles,landscapeTriangles:landscape.triangles,roughs,waypoints:sections.length}};
}
