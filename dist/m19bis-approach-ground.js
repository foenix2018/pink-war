import {ROUTES} from './m19bis-layout.js?v=socles-1';
const clamp=(v)=>Math.max(0,Math.min(1,v));
const smooth=(v)=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
function distance(x,z,points){
 let d=Infinity;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,e]=points[i],dx=c-a,dz=e-b;
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  d=Math.min(d,Math.hypot(x-a-dx*t,z-b-dz*t));
 }
 return d;
}

export function approachGroundSample(x,z){
 const road=distance(x,z,ROUTES[0].points);
 const embankment=distance(x,z,ROUTES[1].points);
 const rockWash=.5+.5*Math.sin(z*.18+x*.51)*Math.cos(z*.32-x*.34);
 const lip=2.19+.23*Math.sin(z*.37)+.15*Math.sin(z*.76+x*.41);
 const asphalt=road-lip;
 const gravel=Math.min(asphalt-1.05-rockWash*.62,embankment-1.86-rockWash*.55);
 return {asphalt,gravel,road,rockWash};
}

// Partition a terrain triangle, interpolating its Y and both fields on the
// original plane. We never move the terrain or add overlapping decals.
function split(poly,key){
 if(poly.every(p=>p[key]<=0))return [poly,[]];
 if(poly.every(p=>p[key]>=0))return [[],poly];
 const inside=[],outside=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],n=a[key],m=b[key];
  if(n<=0)inside.push(a);
  if(n>=0)outside.push(a);
  if((n<0&&m>0)||(n>0&&m<0)){
   const t=n/(n-m),p={};
   for(const k of Object.keys(a))p[k]=mix(a[k],b[k],t);
   p[key]=0;inside.push(p);outside.push(p);
  }
 }
 return [inside,outside];
}

export function partitionApproachTriangle(triangle){
 const [road,verge]=split(triangle,'asphalt');
 const [gravel,rock]=split(verge,'gravel');
 return {road,gravel,rock};
}

export function approachGroundColor(layer,p){
 const damp=.20*(.5+.5*Math.sin(p.x*.62+p.z*.16))+.12*p.rockWash;
 const roadTrack=1-smooth(Math.abs(p.road-.99)/.72);
 if(layer==='road'){
  const dust=(1-smooth(-p.asphalt/.80))*.20;
  const a=.87-damp*.36-roadTrack*.16+dust;
  return [a*.91,a*.95,a];
 }
 if(layer==='gravel'){
  const edge=smooth((p.gravel+.72)/.72),a=.78-damp*.40+.09*edge;
  return [a*.93,a*.96,a];
 }
 const a=.86-damp*.45;
 return [a*.82,a*.87,a*.96];
}
