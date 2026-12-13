// Adapted from the user-supplied eclair_violet_webgpu(1).html. This is a
// world-space storm effect; the standalone demo sky and canvas aren't used.
import {ELECTRIC_ROLE} from './electric-vfx-palette.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function randomFor(seed){
 let x=(0x9e3779b9^(Math.floor(seed)*0x85ebca6b))>>>0;
 if(x===0)x=1;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
}
function subdivide(a,b,depth,rough,rng,out,top){
 if(!depth){out.push(b);return;}
 const t=.38+.24*rng(),dx=b[0]-a[0],dy=b[1]-a[1],lateral=(rng()*2-1)*rough;
 const h=lerp(a[1],b[1],t)+dx*lateral;
 const m=[lerp(a[0],b[0],t)-dy*lateral,top===undefined?h:Math.min(top,h),lerp(a[2],b[2],t)];
 subdivide(a,m,depth-1,rough*.91,rng,out,top);subdivide(m,b,depth-1,rough*.91,rng,out,top);
}
export function buildVioletBolt(anchors,{seed=0,low=false,local=false}={}){
 const rng=randomFor(seed),a=anchors[0],b=anchors.at(-1),origin=[(a[0]+b[0])*.5,0,(a[2]+b[2])*.5];
 // Face the playable area at the world origin without rotating a sky overlay.
 const radial=Math.hypot(origin[0],origin[2]);
 const tangent=local||radial<.01?[1,0,0]:[-origin[2]/radial,0,origin[0]/radial];
 const normal=[-tangent[2],0,tangent[0]];
 const project=p=>[(p[0]-origin[0])*tangent[0]+(p[2]-origin[2])*tangent[2],p[1],(p[0]-origin[0])*normal[0]+(p[2]-origin[2])*normal[2]];
 const world=p=>[origin[0]+tangent[0]*p[0]+normal[0]*p[2],p[1],origin[2]+tangent[2]*p[0]+normal[2]*p[2]];
 const pts=anchors.map(project),span=Math.max(local?.05:1,Math.hypot(pts.at(-1)[0]-pts[0][0],pts.at(-1)[1]-pts[0][1]));
 // Keep the horizon placement and the authored bends, then use the demo's
 // recursive displacement and decaying density at finer spatial scales.
 const main=[pts[0]];
 // Bound the stem at 128 sections (about the same as the reference).
 const depth=Math.max(0,Math.floor(Math.log2((local?12:low?72:128)/Math.max(1,pts.length-1))));
 for(let i=1;i<pts.length;i++)subdivide(pts[i-1],pts[i],depth,.26,rng,main);
 const width=span*(local?.009:.0024);
 const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
 const paths=[{points:main,width,energy:1,kind:'stem'}],branches=local?3:low?5:10;
 for(let j=0;j<branches;j++){
  const t=(j+.6+rng()*.7)/(branches+1),i=clamp(Math.round(t*(main.length-1)),1,main.length-2);
  const a=main[i],side=(j+(seed&1))%2===0?-1:1;
  const len=span*(.08+rng()*.30)*(1-t*.48),dir=Math.sign(pts.at(-1)[1]-pts[0][1])||-1;
  const b=[a[0]+side*len*(.48+rng()*.52),clamp(a[1]+dir*len*(.35+rng()*.90),minY-span*.02,maxY),a[2]];
  const p=[a];subdivide(a,b,local?2:low?3:len>span*.19?5:4,.36,rng,p,maxY);paths.push({points:p,width:span*(.0007+rng()*.00065),energy:.35+rng()*.41,kind:'branch'});
  if(!local&&!low&&rng()<.7){
   const q=p[Math.floor(3+rng()*(p.length-5))],end=[q[0]+side*len*(.15+rng()*.40),clamp(q[1]+dir*len*(.1+rng()*.35),minY-span*.02,maxY),q[2]];
   const s=[q];subdivide(q,end,3,.32,rng,s,maxY);paths.push({points:s,width:span*.00045,energy:.16+rng()*.26,kind:'twig'});
  }
 }
 return paths.map(p=>({...p,points:p.points.map(world),tangent,profile:p.points.map(()=>.78+rng()*.34)}));
}

// 1D RGBA lookup of the reference’s white core and tinted falloff.
// Material opacity controls the pulse; this texture has no cloud/background.
function glowTexture(T,tint){
 const N=256,data=new Uint8Array(N*4);
 const base=new T.Color(tint),warmth=new T.Color(ELECTRIC_ROLE.core);
 const halo=[base.r,base.g,base.b],white=[warmth.r,warmth.g,warmth.b];
 for(let i=0;i<N;i++){
  const k=Math.abs((2*i+1)/N-1)*19;
  const core=Math.exp(-k*k*1.8),inner=Math.exp(-k*k*.13)*.55,glow=Math.exp(-k*.48)*.27,outer=Math.exp(-k*.15)*.045;
  const rgb=tint===ELECTRIC_ROLE.storm ? [.93*core+.42*inner+.39*glow+.30*outer,.78*core+.075*inner+.025*glow+.012*outer,core+.92*inner+glow+.72*outer] : halo.map((v,c)=>white[c]*core+(v*.92+white[c]*.08)*inner+v*(glow+outer*.72));
  const cap=clamp((19-k)/2,0,1),p=Math.max(...rgb);
  for(let c=0;c<3;c++)data[i*4+c]=Math.round(255*rgb[c]/p);
  data[i*4+3]=Math.round(255*Math.min(1,p)*cap);
 }
 const tex=new T.DataTexture(data,N,1,T.RGBAFormat);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
function ribbonGeometry(T,paths){
 const points=[],uv=[],color=[],index=[];
 for(const path of paths){
  const pp=path.points,n=pp.length,start=points.length/3,stem=path.kind==='stem',w=path.width;
  const segment=(a,b)=>{
   const dx=(b[0]-a[0])*path.tangent[0]+(b[2]-a[2])*path.tangent[2],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   return len>1e-6?[-dy/len,dx/len]:[1,0];
  };
  for(let j=0;j<n;j++){
   const prev=segment(pp[Math.max(0,j-1)],pp[Math.max(1,j)]),next=segment(pp[Math.min(n-2,j)],pp[Math.min(n-1,j+1)]);
   const nx=prev[0]+next[0],ny=prev[1]+next[1],len=Math.hypot(nx,ny)||1;
   const f=j/(n-1),taper=stem?lerp(1,.73,f):Math.max(.15,1-f*.88);
   const pWidth=w*19*taper*(.91+.14*path.profile[j]);
   const miter=Math.min(1.45,1/Math.max(.01,(nx*next[0]+ny*next[1])/len));
   const e=path.energy*path.profile[j]*(stem?(j===n-1?.34:1):Math.max(.02,1-f*.98));
   for(const side of [-1,1]){
    const p=pp[j],x=side*nx/len*pWidth*miter,y=side*ny/len*pWidth*miter;
    points.push(p[0]+x*path.tangent[0],p[1]+y,p[2]+x*path.tangent[2]);uv.push(side<0?0:1,.5);color.push(e,e,e);
   }
   if(j<n-1){const i=start+j*2;index.push(i,i+1,i+2,i+1,i+3,i+2);}
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.setIndex(index);geo.computeBoundingSphere();return geo;
}
export function createVioletStormBolt(T,anchors,{low=false,local=false,tint=ELECTRIC_ROLE.storm}={}){
 const map=glowTexture(T,tint),mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({
  map,vertexColors:true,transparent:true,opacity:0,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,fog:local
 }));
 mesh.name=local?'Décharge locale / ramifiée':'Éclair violet / ramifié';mesh.userData.noWorldShadow=true;mesh.visible=false;
 let paths=[];
 return {mesh,refresh(seed){
  paths=buildVioletBolt(anchors,{low,seed,local});mesh.geometry.dispose();mesh.geometry=ribbonGeometry(T,paths);
 },branches:()=>paths.length,dispose(){mesh.geometry.dispose();mesh.material.dispose();map.dispose();}};
}

export function violetStormPulse(age){
 if(age<0||age>=.78)return 0;
 const t=age*1000;
 const discharge=Math.exp(-Math.max(0,t-35)/270),flicker=.62+.24*Math.sin(t*.055)+.14*Math.sin(t*.13);
 // Soft onset/release: the standalone preview's continuous idling bolt
 // would leave an implausible permanent trace in the game.
 return clamp(t/18,0,1)*clamp((780-t)/230,0,1)*clamp(.17+discharge*(.48+flicker*.65)+.18*Math.max(0,Math.sin(t*.018))**12,0,1);
}

// Warm short-circuit: prebuild variants once, never rebuild triangles per frame.
export function createLocalCableArc(T,parent,anchors){
 const bolt=createVioletStormBolt(T,anchors,{low:true,local:true,tint:ELECTRIC_ROLE.exposedCable});
 const variants=[];
 for(let i=0;i<4;i++){bolt.refresh(i);variants.push(bolt.mesh.geometry);bolt.mesh.geometry=new T.BufferGeometry();}
 bolt.mesh.geometry.dispose();bolt.mesh.geometry=variants[0];parent.add(bolt.mesh);
 return {mesh:bolt.mesh,update(active,time){
  bolt.mesh.visible=active;
  if(active){bolt.mesh.geometry=variants[Math.floor(time*24)%variants.length];bolt.mesh.material.opacity=.66+.25*Math.abs(Math.sin(time*77));}
 },dispose(){
  bolt.mesh.removeFromParent();
  for(const geo of variants)if(geo!==bolt.mesh.geometry)geo.dispose();
  bolt.dispose();
 }};
}
