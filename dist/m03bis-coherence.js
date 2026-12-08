import {emitM03FreightTruss} from './m03-freight-truss.js';
import {Assembly,matrix,limb} from './geo.js';
import {createHoistTrolley} from './m03-industrial-models.js';

// One authored structure per function. These coordinates also supply the hulls.
export const SERVICE_RAMP=Object.freeze([
 [62.25,8.53,-56],[68,8.25,-56],[75,7.25,-56],
 [82,5.8,-54],[88,3.65,-48],[91,1.55,-40],[91,.18,-33]
].map(Object.freeze));
export const FREIGHT_GANTRY=Object.freeze({x1:64.5,x2:95.5,z:-81,height:11.4});
export const WORKSHOP_EQUIPMENT=Object.freeze([
 {id:'pompe-atelier-1',prop:'pump',x:38,z:28,hx:1,hz:.75,height:1.6},
 {id:'pompe-atelier-2',prop:'generator',x:38,z:34,hx:1,hz:.75,height:1.5}
].map(Object.freeze));
// Retire the five overlapping visitor-map machines as complete assemblies.
export const RETIRED_MACHINES=Object.freeze(Array.from({length:5},(_,j)=>{
 const x=22+j*3.6,z=25+(j%2)*5;
 return Object.freeze({x1:x-1.08,x2:x+1.08,y1:0,y2:2.65,z1:z-1.08,z2:z+1.5});
}));
const RETIRED_BENCH_SKINS=Array.from({length:7},(_,j)=>({x1:18.4+j*3.8,x2:21.6+j*3.8,y1:0,y2:3.9,z1:35.8,z2:37.8}));
export const inside=(c,b,pad=.025)=>['x','y','z'].every(a=>c[a+'1']>=b[a+'1']-pad&&c[a+'2']<=b[a+'2']+pad);
export const retiredMachineHull=c=>RETIRED_MACHINES.some(b=>inside(c,b));
export const retiredDecoration=c=>retiredMachineHull(c)||RETIRED_BENCH_SKINS.some(b=>inside(c,b));
export function faceBounds(world,q,scale){
 const b={x1:Infinity,y1:Infinity,z1:Infinity,x2:-Infinity,y2:-Infinity,z2:-Infinity};
 for(let v=0;v<4;v++)for(const[a,k]of[['x',0],['y',1],['z',2]]){const n=world.pos[q*12+v*3+k]*scale;b[a+'1']=Math.min(b[a+'1'],n);b[a+'2']=Math.max(b[a+'2'],n);}
 return b;
}
const RAMP_SECTIONS=SERVICE_RAMP.map((p,i)=>{
 const a=SERVICE_RAMP[Math.max(0,i-1)],b=SERVICE_RAMP[Math.min(SERVICE_RAMP.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],n=Math.hypot(dx,dz);
 return [-1,1].map(s=>[p[0]-s*dz/n*3.5,p[1],p[2]+s*dx/n*3.5]);
});
const RAMP_TRIANGLES=RAMP_SECTIONS.slice(1).flatMap((e,i)=>[[RAMP_SECTIONS[i][0],RAMP_SECTIONS[i][1],e[1]],[RAMP_SECTIONS[i][0],e[1],e[0]]]);
export function serviceRampHeight(x,z){
 for(const[a,b,c]of RAMP_TRIANGLES){
  const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]),u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;
  if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return u*a[1]+v*b[1]+(1-u-v)*c[1];
 }
 return null;
}
const RAIL_LEVELS=[.55,1.05],RAIL_RADIUS=.045,POST_RADIUS=.05;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const edgeRuns=RAMP_SECTIONS.slice(1).flatMap((edges,i)=>edges.map((b,side)=>({a:RAMP_SECTIONS[i][side],b,side,i})));
const withY=(p,y)=>[p[0],p[1]+y,p[2]];
const aab=(a,b,r,y0=Math.min(a[1],b[1])-r,y1=Math.max(a[1],b[1])+r)=>({
 x:(a[0]+b[0])/2,z:(a[2]+b[2])/2,hx:Math.abs(a[0]-b[0])/2+r,hz:Math.abs(a[2]-b[2])/2+r,
 y:y0,height:y1-y0,surface:'metal'
});
export function rampGuardHulls(){
 const out=[];
 for(const {a,b} of edgeRuns){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.78);
  for(let j=0;j<n;j++){
   const s=mix(a,b,j/n),e=mix(a,b,(j+1)/n),minY=Math.min(s[1],e[1]),maxY=Math.max(s[1],e[1]);
   const solid=aab(s,e,.057,minY,maxY+1.10);
   const shotParts=RAIL_LEVELS.map(h=>aab(withY(s,h),withY(e,h),RAIL_RADIUS));
   out.push({...solid,kind:'ramp-guard',navPad:.25,shotParts,shotBounds:{...solid,height:solid.height+.02}});
  }
  const posts=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.5);
  for(let j=0;j<posts;j++){
   const p=mix(a,b,j/posts),solid=aab(p,p,POST_RADIUS,p[1],p[1]+1.10);
   out.push({...solid,kind:'ramp-post',navPad:.24});
  }
 }
 return out;
}

export function rampDeckHulls(){
 const out=[];
 for(let i=1;i<RAMP_SECTIONS.length;i++){
  const n=Math.ceil(Math.hypot(SERVICE_RAMP[i][0]-SERVICE_RAMP[i-1][0],SERVICE_RAMP[i][2]-SERVICE_RAMP[i-1][2])/.6);
  for(let j=0;j<n;j++){
   const points=[j/n,(j+1)/n].flatMap(t=>RAMP_SECTIONS[i-1].map((a,k)=>a.map((v,h)=>v+(RAMP_SECTIONS[i][k][h]-v)*t)));
   const xs=points.map(p=>p[0]),zs=points.map(p=>p[2]),ys=points.map(p=>p[1]),y=Math.max(0,Math.min(...ys)-.45);
   // Two millimetres of overlap close numerical seams between adjacent slices.
   out.push({kind:'raised-road',x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2,hx:(Math.max(...xs)-Math.min(...xs))/2+.002,hz:(Math.max(...zs)-Math.min(...zs))/2+.002,y,height:Math.max(...ys)-y,walkableSurface:true,surface:'concrete'});
  }
 }
 for(const[i,p]of rampPillars().entries()){
  const e=RAMP_SECTIONS[i+1],dx=Math.abs(e[1][0]-e[0][0])/7,dz=Math.abs(e[1][2]-e[0][2])/7;
  out.push({kind:'ramp-cap',x:p.x,z:p.z,hx:dx*3.1+dz*.7,hz:dz*3.1+dx*.7,y:p.height-.24,height:.32,walkableSurface:true,surface:'concrete'});
 }
 return out;
}
export function rampPillars(){return SERVICE_RAMP.slice(1,-1).map(([x,y,z])=>({x,z,hx:.6,hz:.6,y:0,height:y-.45}));}
export function createServiceInfrastructure(T,parent,M,{low=false}={}){
 const root=new T.Group();root.name='M03 / bretelle et portique raccordés';parent.add(root);
 const assembly=new Assembly(),deck=[],indices=[],carriageway=[],edges=RAMP_SECTIONS;
 const piece=(m,size,p,rotation=[0,0,0])=>{const g=new T.BoxGeometry(...size);assembly.add(g,m,matrix(p,rotation));g.dispose();};
 const rod=(m,a,b,r=.045,segments=low?6:10)=>{const g=limb(a,b,r,r,segments);assembly.add(g,m);g.dispose();};
 for(let i=0;i<SERVICE_RAMP.length;i++){
  for(const e of edges[i])deck.push(e[0],e[1],e[2],e[0],e[1]-.45,e[2]);
  if(i){const k=(i-1)*4,j=i*4;carriageway.push(k,k+2,j+2,k,j+2,j);indices.push(k+1,j+1,j+3,k+1,j+3,k+3,k,j,k+1,k+1,j,j+1,k+2,k+3,j+2,k+3,j+3,j+2);}
 }
 // Closed ends and shared cross sections keep the deck continuous at bends.
 indices.push(0,1,2,1,3,2);const k=(SERVICE_RAMP.length-1)*4;indices.push(k,k+2,k+1,k+1,k+2,k+3);
 for(const [faces,material] of [[indices,M.concrete],[carriageway,M.asphalt||M.concrete]]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(deck.flatMap((v,i)=>i%3===0?[v/3,deck[i+2]/3]:[]),2));
  g.setIndex(faces);g.computeVertexNormals();assembly.add(g,material);g.dispose();
 }
 const stripes=[],seams=[];
 const strip=(target,i,u0,u1,v0,v1)=>{
  const at=(u,v)=>{
   const p=mix(mix(edges[i][0],edges[i+1][0],u),mix(edges[i][1],edges[i+1][1],u),v);
   p[1]=(serviceRampHeight(p[0],p[2])??p[1])+.015;return p;
  };
  const a=at(u0,v0),b=at(u0,v1),c=at(u1,v1),d=at(u1,v0);
  target.push(...a,...b,...c,...a,...c,...d);
 };
 for(let i=0;i<edges.length-1;i++){
  // Two painted shoulders and inset expansion joints follow the true slope.
  for(let u=0;u<1;u+=.25)for(const v of [.061,.927])strip(stripes,i,u,u+.25,v,v+.012);
  if(i)strip(seams,i,0,.014,.025,.975);
 }
 for(const [p,m] of [[stripes,M.white||M.galva],[seams,M.dark]]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();assembly.add(g,m);g.dispose();
 }
 let guardPosts=0;
 for(const {a,b,side} of edgeRuns){
  for(const h of RAIL_LEVELS)rod(M.galva,withY(a,h),withY(b,h),RAIL_RADIUS);
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.5);
  for(let j=0;j<n;j++){
   const p=mix(a,b,j/n);guardPosts++;
   rod(M.galva,p,withY(p,1.10),POST_RADIUS);
   piece(M.dark,[.19,.047,.19],withY(p,.024));
   const yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);
   const f=side===0?.054:-.054,norm=[Math.cos(yaw)*f,0,-Math.sin(yaw)*f];
   piece(M.yellow,[.018,.16,.12],[p[0]+norm[0],p[1]+.86,p[2]+norm[2]],[0,yaw,0]);
  }
 }
 for(const[i,p]of rampPillars().entries()){
  const g=new T.CylinderGeometry(.5,.6,p.height,low?8:14);assembly.add(g,M.concrete,matrix([p.x,p.height/2,p.z]));g.dispose();const e=edges[i+1],yaw=Math.atan2(-(e[1][2]-e[0][2]),e[1][0]-e[0][0]);piece(M.concrete,[6.2,.32,1.4],[p.x,p.height-.08,p.z],[0,yaw,0]);
 }
 const B=FREIGHT_GANTRY;
 const freightTruss=emitM03FreightTruss(B,{M,piece,rod:(m,a,b,r)=>rod(m,a,b,r,low?4:8)});
 assembly.build(root,{name:'structure porteuse'});
 // The trolley, cable and hook remain connected to the overhead rail.
 const trolley=new T.Group();trolley.name='chariot de levage sur rail';trolley.position.set(76,B.height-.55,B.z);root.add(trolley);
 const body=createHoistTrolley(T,{...M,rubber:M.dark},{low});trolley.add(body);
 const cable=new T.Mesh(new T.CylinderGeometry(.035,.035,2.2,6),M.galva);cable.position.y=-1.55;trolley.add(cable);
 const hook=new T.Mesh(new T.TorusGeometry(.22,.055,6,16,Math.PI*1.5),M.galva);hook.position.y=-2.7;trolley.add(hook);
 return {root,freightTruss,ramp:{guardPosts,markingTriangles:(stripes.length+seams.length)/9},update(t){trolley.position.x=80+Math.sin(t*.15)*10;}};
}
