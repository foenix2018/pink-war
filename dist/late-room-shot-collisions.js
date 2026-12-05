import {furnitureParts,planM14Furniture} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';

const plans=new WeakMap();
export function lateRoomShotCollisions(plan,chapter,movement){
 let byChapter=plans.get(plan);if(!byChapter){byChapter=new Map();plans.set(plan,byChapter);}
 let models=byChapter.get(chapter);
 if(!models){
  const list=chapter===14?planM14Furniture(plan):planLateRooms(plan,chapter);
  models=new Map(list.map(p=>[p.id,shotModel(p)]));byChapter.set(chapter,models);
 }
 const used=new Set();
 return movement.map(c=>{
  const id=c.id?.replace(/-part-\d+$/,'');
  if(!models.has(id))return c;
  if(used.has(id))return {...c,ballistic:false};
  used.add(id);return {...c,...models.get(id)};
 });
}
function shotModel(p){
 const s=Math.sin(p.face),c=Math.cos(p.face);
 const shotParts=furnitureParts(p).map(a=>{
  const u=a.x*p.front,v=a.z*p.depth,q=Math.sin(a.tilt),r=Math.cos(a.tilt),round=a.shape==='cyl';
  return {x:p.x+u*c+v*s,y:p.y+a.y*p.renderHeight,z:p.z-u*s+v*c,
   axes:[[c,q*s,-r*s],[0,r,q],[s,-q*c,r*c]],
   halves:[a.w*p.front*(round?1:.5),a.h*p.renderHeight*.5,a.d*p.depth*(round?1:.5)],
   round,surface:a.m==='glass'?'glass':a.m==='fabric'?'fabric':'metal'};
 });
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of shotParts){
  const at=[p.x,p.y,p.z];
  for(let i=0;i<3;i++){
   const h=p.axes.reduce((n,a,j)=>n+Math.abs(a[i])*p.halves[j],0);
   lo[i]=Math.min(lo[i],at[i]-h-.001);hi[i]=Math.max(hi[i],at[i]+h+.001);
  }
 }
 return {shotParts,shotBounds:{x:(lo[0]+hi[0])/2,y:lo[1],z:(lo[2]+hi[2])/2,hx:(hi[0]-lo[0])/2,hz:(hi[2]-lo[2])/2,height:hi[1]-lo[1]}};
}
