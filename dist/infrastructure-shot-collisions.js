import {railDetail} from './infrastructure-detail.js';
import {makeShotBeam} from './world-collision.js';

// Share the shot shape across a run without replacing its walking envelope.
export function detailedRailShots(a,b,movement,extras=[]){
 const details=[...railDetail(a,b,{compact:true}),...extras];
 if(!details.length)return movement;
 const shotParts=details.map(p=>{
  if(p.kind==='box'){
   const [x,y,z]=p.p;return {x,y:y-p.h/2,z,hx:p.w/2,hz:p.d/2,height:p.h,surface:'metal'};
  }
  return p.g==='cyl'?{a:p.a,b:p.b,r:p.w,surface:'metal'}:makeShotBeam(p.a,p.b,p.w);
 });
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of shotParts){
  const center=p.axes?[p.x,p.y,p.z]:p.a?null:[p.x,p.y+p.height/2,p.z],half=[p.hx,p.height/2,p.hz];
  for(let i=0;i<3;i++){
   const h=p.axes?p.axes.reduce((n,u,j)=>n+Math.abs(u[i])*p.halves[j],0):p.a?p.r:half[i];
   lo[i]=Math.min(lo[i],(center?center[i]:Math.min(p.a[i],p.b[i]))-h-.001);
   hi[i]=Math.max(hi[i],(center?center[i]:Math.max(p.a[i],p.b[i]))+h+.001);
  }
 }
 const shotBounds={x:(lo[0]+hi[0])/2,y:lo[1],z:(lo[2]+hi[2])/2,hx:(hi[0]-lo[0])/2,hz:(hi[2]-lo[2])/2,height:hi[1]-lo[1]};
 return movement.map((c,i)=>i===0?{...c,shotParts,shotBounds}:{...c,ballistic:false});
}

// The N13 lamps and cable clips use the same positions for render and shot.
export function m13BaseRailFixtures(a,b){
 const len=Math.hypot(b[0]-a[0],b[2]-a[2]),parts=[];
 for(let k=4;k<len-2;k+=12){
  const t=k/len,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
  parts.push({kind:'box',p:[x,a[1]+1.23,z],w:.23,h:.15,d:.23,m:'dark'},
             {kind:'box',p:[x,a[1]+1.34,z],w:.16,h:.07,d:.16,m:'warm'});
 }
 if(len>=4){
  const n=Math.ceil(len/5),at=(t,y)=>[a[0]+(b[0]-a[0])*t,a[1]+y,a[2]+(b[2]-a[2])*t];
  for(let i=0;i<n;i++)for(const [y,w,m,g] of [[-.4,.18,'dark','box'],[-.6,.065,'pink','cyl']]){
   const t=(i+.12)/n,u=(i+.82)/n;
   parts.push({kind:'beam',a:at(t,y),b:at(u,y),w,m,g});
  }
 }
 return parts;
}
export function m14HighRailFixtures(a,b){
 return a[1]>=55&&b[1]>=55?[{kind:'beam',a:[a[0],a[1]-.48,a[2]],b:[b[0],b[1]-.48,b[2]],w:.055,m:'pink',g:'cyl'}]:[];
}
