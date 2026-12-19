// Plan-space profiles for the cut through the foundry deck. The same triangles
// carry the material and provide footing after the metal has cooled.
export const FOUNDRY_CHANNELS=[
 [[585,306],[591,343],[611,353],[631,373],[631,411]],
 [[628,508],[627,587],[597,590]],
 [[630,454],[630,479]]
];
const radii=[
 [[0,5.2],[.35,10.2],[.60,5.3],[1,5.2]],
 [[0,5.2],[.77,5.2],[1,12.7]],
 [[0,5.2],[1,5.2]]
];
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const lerp=(a,b,t)=>a+(b-a)*t;
const steps=(path,widths)=>{
 const norms=path.slice(1).map((b,j)=>{const a=path[j],d=dist(a,b);return [-(b[1]-a[1])/d,(b[0]-a[0])/d];});
 const miter=path.map((_,j)=>{
  const a=norms[Math.max(0,j-1)],b=norms[Math.min(norms.length-1,j)];
  const x=a[0]+b[0],y=a[1]+b[1],L=Math.hypot(x,y),k=Math.max(.68,(x*a[0]+y*a[1])/L);
  return [x/(L*k),y/(L*k)];
 });
 return path.flatMap((a,j)=>{
  if(j===path.length-1)return [];
  const b=path[j+1],d=dist(a,b),extra=widths[j].slice(1,-1).map(q=>q[0]);
  // The head and tail rise gently back to the deck; never insert a vertical step.
  const stops=[...new Set([0,...extra,...(j===0?[Math.min(.24,4/d)]:[]),...(j===path.length-2?[1-Math.min(.22,4/d)]:[]),...(j===path.length-2?[1]:[])])].sort((a,b)=>a-b);
  return stops.map(t=>{
   const w=widths[j],k=Math.max(1,w.findIndex(q=>q[0]>=t)),p=w[k-1],q=w[k];
   const r=lerp(p[1],q[1],(t-p[0])/(q[0]-p[0]));
   return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(miter[j][0],miter[j+1][0],t),lerp(miter[j][1],miter[j+1][1],t),r,(j===0&&t===0)||(j===path.length-2&&t===1)?0:-.66];
  });
 });
};
// Widths at corners agree segment-to-segment; the last main leg stays narrow.
const widths=[
 [radii[0],[[0,5.2],[1,5.2]],[[0,5.2],[1,5.2]],[[0,5.2],[1,5.2]]],
 [[[0,5.2],[1,5.2]],radii[1]],
 [radii[2]]
];
export const FOUNDRY_CUTS=FOUNDRY_CHANNELS.map((path,i)=>{
 const rings=steps(path,widths[i]).map(([u,v,x,z,r,y])=>[-1,-.72,.72,1].map(q=>[u+x*r*q,v+z*r*q,Math.abs(q)===1?0:y]));
 const tris=[];
 for(let j=1;j<rings.length;j++)for(let k=1;k<4;k++){
  const a=rings[j-1][k-1],b=rings[j-1][k],c=rings[j][k],d=rings[j][k-1];
  tris.push([a,b,c],[a,c,d]);
 }
 const top=rings.map(r=>r[0].slice(0,2)).concat(rings.map(r=>r[3].slice(0,2)).reverse());
 const poly=top.flatMap(([u,v])=>[u,v]),us=poly.filter((_,k)=>k%2===0),vs=poly.filter((_,k)=>k%2===1);
 return {top,tris,minU:Math.min(...us),maxU:Math.max(...us),minV:Math.min(...vs),maxV:Math.max(...vs)};
});
export function foundryFooting(u,v){
 for(const {tris,minU,maxU,minV,maxV} of FOUNDRY_CUTS){
  if(u<minU||u>maxU||v<minV||v>maxV)continue;
  for(const [a,b,c] of tris){
   const x=b[0]-a[0],y=b[1]-a[1],X=c[0]-a[0],Y=c[1]-a[1],d=x*Y-y*X;
   if(Math.abs(d)<1e-8)continue;
   const r=((u-a[0])*Y-(v-a[1])*X)/d,s=(x*(v-a[1])-y*(u-a[0]))/d;
   if(r>=-1e-7&&s>=-1e-7&&r+s<=1+1e-7)return Math.min(0,a[2]+r*(b[2]-a[2])+s*(c[2]-a[2]));
  }
 }
 return 0;
}
