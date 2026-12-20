// Asset dressing. All links have endpoints on authored machine ports.
// Points are (u, v, elevation) from the plan, not independent colliders.
const cooling=[
 {name:'départ depuis le collecteur',r:.15,shade:.77,points:[[760,538.14,6.17],[760,530,6.17],[770,508,6.17],[790,489,6.07],[797,481,5.91],[797,481,2.67]]},
 {name:'retour depuis la seconde cuve',r:.105,shade:.65,points:[[777.19,534.17,5.99],[783.2,529.4,5.99],[786,516,6.01],[794,499,5.96],[802.44,488.73,5.65],[802.44,488.73,3.60]]},
];
const trunk=[[651.02,125.71,5.23],[663.54,119.13,5.23],[708,113.1,5.23],[752.39,119.19,5.23],[780.4,137.9,5.23]];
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
 const n=original.attributes.position.count,base=original.index.count;
 const blend=(a,b)=>{const out=new Float32Array(a.length+b.length);out.set(a);out.set(b,a.length);return out;};
 const g=new T.BufferGeometry(),rgb=new Uint8Array((n+col.length)*3),indices=new Uint32Array(base+ix.length);
 rgb.set(original.attributes.color.array);
 col.forEach((v,j)=>rgb.fill(Math.round(255*v),(n+j)*3,(n+j+1)*3));
 indices.set(original.index.array);ix.forEach((j,k)=>indices[base+k]=j+n);
 g.setAttribute('position',new T.BufferAttribute(blend(original.attributes.position.array,pos),3));
 g.setAttribute('uv',new T.BufferAttribute(blend(original.attributes.uv.array,uv),2));
 g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
 const Index=g.attributes.position.count>65535?Uint32Array:Uint16Array;
 g.setIndex(new T.BufferAttribute(Index.from(indices),1));g.computeVertexNormals();g.computeBoundingSphere();
 original.dispose();
 return {g,links:entries.map(e=>({...e,start:e.start+base,end:e.end+base}))};
}
