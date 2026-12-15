import {cutJanusRect} from './m08-junctions.js';

export const QUAY_CHANNELS=Object.freeze([
 {id:'service',x1:11.2,x2:46.6,z:64.70,half:.180},
 {id:'chargement',x1:29.5,x2:72.7,z:90.88,half:.197}
].map(Object.freeze));
export const QUAY_RECESSES=Object.freeze(QUAY_CHANNELS.map(p=>Object.freeze({
 x1:p.x1-.12,x2:p.x2+.12,z1:p.z-p.half-.19,z2:p.z+p.half+.19
})));
export const cutQuayChannels=rows=>QUAY_RECESSES.reduce((a,f)=>a.flatMap(p=>cutJanusRect(p,f).map(q=>({...p,...q}))),rows);
export function planQuayGrates(low=false){
 const result=[];
 for(const p of QUAY_CHANNELS){
  const pitch=low?.119:.084;
  for(let i=0,x=p.x1;x<p.x2-.002;i++){
   let b=Math.min(p.x2,x+[1.78,1.34,2.12,1.54,1.91][i%5]);
   if(p.x2-b<.39)b=p.x2;
   const a=x+.013,t=b-.013,rows=Math.max(2,Math.floor((t-a-.10)/pitch));
   result.push({...p,a,b:t,n:rows,cap:i===0||b===p.x2,wear:(i+2)%7===0});
   x=b;
  }
 }
 return result;
}
export const QUAY_POOL_MARKS=Object.freeze([
 {x:38.10,z:90.22,r:1.55,d:.31,a:.029},{x:48.64,z:91.51,r:1.36,d:.294,a:-.023},
 {x:57.83,z:90.16,r:1.43,d:.33,a:.019},{x:66.41,z:91.53,r:1.35,d:.297,a:-.029},
 {x:23.56,z:64.08,r:1.03,d:.24,a:.035},{x:36.67,z:65.26,r:1.19,d:.235,a:-.021},
 {x:34.52,z:91.49,r:1.26,d:.31,a:.019},{x:70.92,z:90.21,r:1.07,d:.31,a:-.031}
].map(Object.freeze));
export function poolTouchesChannel(p){
 const c=Math.abs(Math.cos(p.a)),s=Math.abs(Math.sin(p.a)),w=c*p.r+s*p.d,d=s*p.r+c*p.d;
 return QUAY_CHANNELS.some(a=>p.x+w>a.x1-.07&&p.x-w<a.x2+.07&&Math.abs(p.z-a.z)<a.half+d+.048);
}
export function renderQuayApron(M,{floorRect,quad,low}){
 const grates=planQuayGrates(low);
 let ribs=0;
 for(const p of QUAY_CHANNELS){
  const {x1,x2,z,half:h}=p;
  // The concrete mesh is cut around this recess. The dark bed lies below
  // the wearing surface; bars, collar and joints never exceed 2 cm.
  floorRect(M.quayDrainBed,x1-.11,x2+.11,z-h-.015,z+h+.015,-.005);
  for(const s of [-1,1]){
   const zz=z+s*h;
   if(s<0)quad(M.quayDrainBed,[x1,-.005,zz],[x2-x1,0,0],[0,.014,0]);
   else quad(M.quayDrainBed,[x2,-.005,zz],[x1-x2,0,0],[0,.014,0]);
   const a=Math.min(zz,zz+s*.188),b=Math.max(zz,zz+s*.188);
   floorRect(M.quayDrainCollar,x1-.119,x2+.119,a,b,.009);
   floorRect(M.quayDrainFrame,x1,x2,zz-.025,zz+.025,.014);
  }
  for(const x of [x1-.06,x2+.06])floorRect(M.quayDrainCollar,x-.059,x+.059,z-h,z+h,.010);
 }
 for(const p of grates){
  const {a,b,z,half:h,n}=p,mid=(a+b)*.5;
  for(const x of [a+.018,b-.018])floorRect(M.quayDrainFrame,x-.018,x+.018,z-h+.025,z+h-.025,.015);
  if(p.cap)floorRect(M.quayDrainFrame,mid-.176,mid+.176,z-.041,z+.041,.014);
  const step=(b-a-.071)/n;
  for(let j=0;j<n;j++){
   const x=a+.036+(j+.50)*step,w=low?.048:.033;
   // Break the single bright comb silhouette with bounded, darker galvanized modules.
   floorRect(p.wear&&j%5!==0?M.quayDrainFrame:M.quayDrainSlat,x-w*.5,x+w*.5,z-h+.031,z+h-.031,.013);
   ribs++;
  }
  for(const s of [-1,1]){
   const x=s<0?a+.018:b-.018;
   floorRect(M.quayDrainBed,x-.037,x+.037,z-.010,z+.010,.017);
  }
 }
 return {drains:QUAY_CHANNELS.length,modules:grates.length,ribs};
}
