import {indexGalleryFaces} from './m07-index-gallery.js';
// The abandoned upper water gallery follows the old wall and keeps
// the two missing spans around the fallen pier entirely open.
const runs=[{from:0,to:4,arches:[1,2],heights:[.52,1.08,1.24,.91,1.15,.84,1.24,.94,.46]},
 {from:6,to:11,arches:[7,8,9],heights:[.41,.84,.99,1.13,.97,1.18,.88,1.02,.91,.65,.31]}];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function planM07AqueductGallery(a,terrain,water){
 const dx=a.x1-a.x0,dz=a.z1-a.z0,L=Math.hypot(dx,dz),span=L/a.piers;
 const u=dx/L,v=dz/L;
 let top=0;
 for(let k=0;k<=40;k++){const x=a.x0+dx*k/40,z=a.z0+dz*k/40;top=Math.max(top,terrain(x,z)+3.4,water(x,z)+6.5);}
 const at=(s,h,o)=>[a.x0+u*s-v*o,top+h,a.z0+v*s+u*o];
 return {a,span,top,at,runs:runs.map(r=>({...r,start:r.from*span,end:r.to*span}))};
}
export function attachM07AqueductGallery(T,root,a,terrain,water,{low=false,map=null,normalMap=null}={}){
 const p=planM07AqueductGallery(a,terrain,water),{span,at}=p;
 const materials={
  stone:new T.MeshStandardMaterial({map,normalMap,color:0xc9c6b8,roughness:.94}),
  shadow:new T.MeshStandardMaterial({map,normalMap,color:0xacada1,roughness:.97}),
  moss:new T.MeshStandardMaterial({map,normalMap,color:0x9b9e83,roughness:1}),
 };
 const layers=new Map();
 function tri(key,a,b,c){if(!layers.has(key))layers.set(key,[]);layers.get(key).push(...a,...b,...c);}
 function quad(k,a,b,c,d){tri(k,a,b,c);tri(k,a,c,d);}
 function section(x0,x1,y0,y1,d0,d1){
  const ring=(x,y,d)=>[at(x,y,-d),at(x,y,d)];
  const A=ring(x0,y0,d0),B=ring(x1,y0,d0),C=ring(x1,y1,d1),D=ring(x0,y1,d1);
  quad('shadow',A[0],D[0],C[0],B[0]);quad('stone',A[1],B[1],C[1],D[1]);
  quad('shadow',A[0],A[1],D[1],D[0]);quad('shadow',B[1],B[0],C[0],C[1]);
  quad('moss',D[0],D[1],C[1],C[0]);
 }
 let arches=0;
 for(const run of p.runs){
  for(const off of [-1,1])for(let i=1;i<run.heights.length;i++){
   const h0=run.heights[i-1]+1.21,h1=run.heights[i]+1.21,step=(run.end-run.start)/(run.heights.length-1);
   const s0=run.start+(i-1)*step+.13,s1=run.start+i*step-.13;
   const near=.61*off,far=1.10*off;
   const f0=at(s0,1.19,far),f1=at(s1,1.19,far),f2=at(s1,h1,far),f3=at(s0,h0,far);
   const b0=at(s0,1.19,near),b1=at(s1,1.19,near),b2=at(s1,h1,near),b3=at(s0,h0,near);
   const face=(k,...points)=>quad(k,...(off>0?points:points.reverse()));
   face('stone',f0,f1,f2,f3);face('shadow',b1,b0,b3,b2);
   face('shadow',b0,f0,f3,b3);face('shadow',f1,b1,b2,f2);
   face('moss',f3,f2,b2,b3);
  }
  for(const i of run.arches){
   const cx=(i+.5)*span,wide=span*.36,y=2.10,outer=wide+.36,rise=2.41;
   const P=(u,r,h,depth)=>at(cx+Math.cos(u)*r,y+Math.sin(u)*h,depth);
   section(cx-outer-.19,cx-wide+.06,1.23,y+.04,1.12,.87);
   section(cx+wide-.06,cx+outer+.21,1.23,y+.04,1.11,.87);
   const n=low?9:15;
   for(let j=0;j<n;j++){
    const u=j*Math.PI/n+.014,v=(j+1)*Math.PI/n-.014;
    for(const s of [-1,1]){
     const I=P(u,wide,rise,s*.88),J=P(v,wide,rise,s*.88),K=P(v,outer,rise+.39,s*.97),L=P(u,outer,rise+.39,s*.97);
     quad(j%4===0?'moss':'stone',...(s===-1?[I,J,K,L]:[L,K,J,I]));
    }
    const a=P(u,wide,rise,-.88),b=P(v,wide,rise,-.88),c=P(v,wide,rise,.88),d=P(u,wide,rise,.88);
    quad('shadow',a,b,c,d);
    const e=P(u,outer,rise+.39,-.97),f=P(v,outer,rise+.39,-.97),g=P(v,outer,rise+.39,.97),h=P(u,outer,rise+.39,.97);
    quad('moss',h,g,f,e);quad('shadow',d,h,e,a);quad('shadow',b,f,g,c);
   }
   arches++;
  }
 }
 let triangles=0,bytesBefore=0,bytesAfter=0;
 for(const [k,a] of layers){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2]*.38)*.43,a[i+1]*.52]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const packed=indexGalleryFaces(T,g);bytesBefore+=packed.before;bytesAfter+=packed.after;
  const o=new T.Mesh(packed.geometry,materials[k]);o.name='N07 / ancienne galerie haute / '+k;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);
  triangles+=a.length/9;
 }
 return {arches,triangles,batches:layers.size,base:p.top,bytesBefore,bytesAfter};
}
