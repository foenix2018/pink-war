// Asset dressing. All links have endpoints on authored machine ports.
// Points are (u, v, elevation) from the plan, not independent colliders.
const cooling=[
 {name:'départ depuis le collecteur',r:.15,shade:.77,points:[[760,538.14,6.17],[760,530,6.17],[770,508,6.17],[790,489,6.07],[797,481,5.91],[797,481,2.67]]},
 {name:'retour depuis la seconde cuve',r:.105,shade:.65,points:[[777.19,534.17,5.99],[783.2,529.4,5.99],[786,516,6.01],[794,499,5.96],[802.44,488.73,5.65],[802.44,488.73,3.60]]},
];
const trunk=[[651.02,125.71,5.23],[663.54,119.13,5.23],[708,113.1,5.23],[752.39,119.19,5.23],[780.4,137.9,5.23]];
// Along the straight spans only. Roof feet for both rendering profiles are
// surveyed against the finished shell: each bearing plate overlaps the
// soffit, not a decorative ceiling liner or a transparent rack face.
export const CONTROL_TRUSS=Object.freeze([
 [1,.50,10.05,10.08],[2,.22,10.20,10.24],[2,.59,10.33,10.35],[2,.89,10.38,10.39],
 [3,.36,10.37,9.95],[3,.74,10.32,10.30],[4,.29,10.15,10.13],[4,.76,10.02,9.99],
].map(Object.freeze));
const control=[
 {name:'collecteur blindé de baies',r:.154,shade:.80,points:trunk},
 ...trunk.map(([u,v,y],i)=>({name:'alimentation de baie '+(i+1),r:.082,shade:.62,points:[[u,v,y],[u,v,4.35]]})),
 {name:'bus de données découplé',r:.061,shade:.73,points:trunk.map(([u,v])=>[u,v+.25,4.91])},
];
export const MACHINE_LINKS=Object.freeze({foundry:cooling,control});
export function appendMachineLinks(T,original,which,{low,wx,wz}){
 const P=(u,v,y)=>new T.Vector3(wx(v),y,wz(u)),up=new T.Vector3(0,1,0),ref=new T.Vector3(0,0,1);
 const pos=[],uv=[],col=[],ix=[],entries=[];
 const node=(p,tone,u,v)=>{
  pos.push(...p.toArray());uv.push(u,v);col.push(tone);
 };
 function round(src){
  const out=[src[0]];
  for(let i=1;i<src.length-1;i++){
   const C=src[i],a=src[i-1],b=src[i+1],rad=Math.min(.59,C.distanceTo(a)*.38,C.distanceTo(b)*.38);
   const A=C.clone().lerp(a,rad/C.distanceTo(a)),B=C.clone().lerp(b,rad/C.distanceTo(b));
   for(let j=0;j<=(low?3:6);j++){
    const t=j/(low?3:6),k=1-t;
    out.push(A.clone().multiplyScalar(k*k).addScaledVector(C,2*t*k).addScaledVector(B,t*t));
   }
  }
  return [...out,src.at(-1)];
 }
 function sweep(path,sides,tone,radii){
  const off=pos.length/3,metric=[0];for(let j=1;j<path.length;j++)metric.push(metric[j-1]+path[j].distanceTo(path[j-1]));
  let last=null,X=null;const rotate=new T.Quaternion();
  for(let j=0;j<path.length;j++){
   const tangent=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize();
   if(last)X.applyQuaternion(rotate.setFromUnitVectors(last,tangent)).normalize();
   else X=tangent.clone().cross(Math.abs(tangent.y)>.9?ref:up).normalize();
   const Y=tangent.clone().cross(X);last=tangent;
   for(let i=0;i<=sides;i++){
    const q=(i%sides)*Math.PI*2/sides,r=typeof radii==='number'?radii:radii[j];
    node(path[j].clone().addScaledVector(X,r*Math.cos(q)).addScaledVector(Y,r*Math.sin(q)),tone,i/sides,metric[j]*.66);
   }
   if(j===0)continue;
   for(let i=0;i<sides;i++){
    const a=off+(j-1)*(sides+1)+i,b=a+sides+1;
    ix.push(a,a+1,b+1,a,b+1,b);
   }
  }
  for(let i=1;i<sides-1;i++){
   const last=off+(path.length-1)*(sides+1);
   ix.push(off,off+i+1,off+i,last,last+i,last+i+1);
  }
 }
 function collar(C,axis,r,wide=.123){
  const A=axis.clone().normalize(),at=h=>C.clone().addScaledVector(A,h);
  sweep([at(-wide),at(-wide*.55),at(wide*.55),at(wide)],low?8:12,.91,[r,r*1.52,r*1.52,r]);
 }
 for(const def of MACHINE_LINKS[which]){
  const start=ix.length,path=def.points.map(p=>P(...p));
  const A=path[0],Z=path.at(-1);
  sweep(round(path),low?7:12,def.shade,def.r);
  for(const [a,b] of [[A,path[1]],[Z,path.at(-2)]]){
   const axis=b.clone().sub(a).normalize();
   collar(a.clone().addScaledVector(axis,.115),axis,def.r,.126);
  }
  // An extra rolled seam along the foundry spine keeps the long tube readable.
  if(which==='foundry'){
   const a=path[1],b=path[2];collar(a.clone().lerp(b,.62),b.clone().sub(a),def.r,.10);
  }
  entries.push({name:def.name,start,end:ix.length,from:A.toArray(),to:Z.toArray()});
 }
 const fit=[];
 if(which==='control'){
  // All the steelwork uses the same opaque UV-mapped mesh as the pipes.
  // Broad webs at the roof taper to a narrow saddle, preserving the
  // sightline to the digital readouts and the entire gameplay collision set.
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const channel=(a,b,r,tone=.92)=>sweep([a,b],4,tone,r);
  for(const [span,t,h0,h1] of CONTROL_TRUSS){
   const [a,b]=trunk.slice(span-1,span+1).map(p=>P(...p));
   const along=b.clone().sub(a).normalize(),c=a.clone().lerp(b,t),D=c.clone().add(v(wx(.25)-wx(0),-.32,0));
   const xy=(u,h,dx=.410)=>c.clone().addScaledVector(along,u).add(v(dx,h-c.y,0));
   const lo=[xy(-.20,5.51),xy(.20,5.51)],hi=[xy(-.39,h0),xy(.39,h1)];
   const start=ix.length,lastTone=col.length;
   for(let j=0;j<2;j++){
    channel(lo[j],hi[j],.102,.83);
    sweep([hi[j].clone().add(v(0,-.055,0)),hi[j].clone().add(v(0,.075,0))],low?6:8,.95,.257);
    // Flange and lock nut sit against the roof, with no floating bolt heads.
    sweep([hi[j].clone().add(v(0,-.145,0)),hi[j].clone().add(v(0,-.045,0))],6,.98,.15);
   }
   for(let j=0;j<3;j++){
    const a=lo[j%2].clone().lerp(hi[j%2],j/3);
    const b=lo[1-j%2].clone().lerp(hi[1-j%2],(j+1)/3);
    channel(a,b,.055,.77);
   }
   channel(lo[0],lo[1],.12);
   channel(xy(0,5.52,-.035),xy(0,5.52,.46),.098);
   channel(xy(0,4.76,.41),xy(0,5.52,.41),.105,.81);
   channel(xy(0,4.76,-.065),xy(0,4.76,.46),.094);
   // Independent split saddles separate power from the lower data conduit.
   collar(c,along,.148,.157);collar(D,along,.070,.12);
   // Translucent-free graphite finish stays darker than nearby screen edges.
   for(let q=lastTone;q<col.length;q++)col[q]*=.67;
   fit.push({span,t,from:lo[0].toArray(),feet:hi.map(q=>q.toArray()),clamps:[c.toArray(),D.toArray()],start,end:ix.length});
  }
 }
 const n=original.attributes.position.count,base=original.index.count;
 const blend=(a,b)=>{const out=new Float32Array(a.length+b.length);out.set(a);out.set(b,a.length);return out;};
 const Index=n+col.length>65536?Uint32Array:Uint16Array;
 const g=new T.BufferGeometry(),rgb=new Uint8Array((n+col.length)*3),indices=new Index(base+ix.length);
 rgb.set(original.attributes.color.array);
 col.forEach((v,j)=>rgb.fill(Math.round(255*v),(n+j)*3,(n+j+1)*3));
 indices.set(original.index.array);ix.forEach((j,k)=>indices[base+k]=j+n);
 g.setAttribute('position',new T.BufferAttribute(blend(original.attributes.position.array,pos),3));
 g.setAttribute('uv',new T.BufferAttribute(blend(original.attributes.uv.array,uv),2));
 g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
 g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();g.computeBoundingSphere();
 original.dispose();
 return {g,links:entries.map(e=>({...e,start:e.start+base,end:e.end+base})),supports:fit.map(e=>({...e,start:e.start+base,end:e.end+base})),indexBytesAvoided:indices.length*4};
}
