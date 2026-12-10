import {ROAD_DECKS,FLOORS,floorAt} from './m12-layout.js';

export const BRIDGE_RUNS=Object.freeze([[8,9],[13,14],[17,18,19,20],[27,28],[31,32,33]].map(Object.freeze));
const foot=-27.85;
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const down=([x,y,z],h)=>[x,y-h,z];
export function m12BridgePlan(){
 const spans=BRIDGE_RUNS.flatMap((run,group)=>run.map(i=>{
  const {a,b,edges}=ROAD_DECKS[i],length=Math.hypot(b[0]-a[0],b[2]-a[2]),depth=group===3?.79:1.04;
  // Follow the same miter as the actual deck. No structure sticks out into the lane.
  const sides=edges.map(([p,q])=>[mix(a,p,.77),mix(b,q,.77)]);
  return {i,group,a,b,length,depth,sides,n:Math.max(2,Math.ceil(length/4.2))};
 }));
 const piers=BRIDGE_RUNS.flatMap((run,g)=>{
  const candidates=run.slice(1).map(i=>({i,t:0}));
  if(g===3||g===1)candidates[0].t=.13;
  return candidates.map(({i,t})=>{
   const s=spans.find(p=>p.i===i),[x,y,z]=mix(s.a,s.b,t);
   const land=FLOORS.filter(f=>x>=f.x1+.25&&x<=f.x2-.25&&z>=f.z1+.25&&z<=f.z2-.25&&f.height<=y-1.6).sort((a,b)=>b.height-a.height)[0];
   const perLand=floorAt(x,z);
   const ys=y-.23-s.depth;
   if(perLand>=ys-.34)return null;
   const a=mix(s.sides[0][0],s.sides[0][1],t),b=mix(s.sides[1][0],s.sides[1][1],t);
   return {i,group:g,t,x,y,z,top:ys,foot:land?land.height-.26:foot,ground:land?.id??'lac',
    axis:Math.atan2(s.b[0]-s.a[0],s.b[2]-s.a[2]),saddle:[down(a,.23+s.depth),down(b,.23+s.depth)]};
  }).filter(Boolean);
 });
 return {spans,piers};
}
