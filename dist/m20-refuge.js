import {attachArchiveReading} from './m15-archive-reading.js';

const roomId='s20-sector-0-0';
const modules=[
 ['radio',-2.19,-.50,.81,1.62,1.245,'wood'],
 ['chaise',-1.34,-.50,.50,.49,.95,'dark'],
 ['rayonnage',-2.36,1.52,.58,1.38,1.68,'aegis'],
];
export function planM20Refuge(spaces){
 const room=spaces.shelters.find(s=>s.id===roomId);
 if(!room)return null;
 const furniture=modules.map(([name,dx,dz,w,d,h,material])=>({
  id:roomId+'-'+name,name,x:room.x+dx,y:room.y,z:room.z+dz,w,d,h,material,
 }));
 return {room,furniture,replaces:roomId+'-furn'};
}
export function refugeSpacePlan(spaces){
 const plan=planM20Refuge(spaces);
 return plan?{...spaces,furniture:spaces.furniture.filter(f=>f.id!==plan.replaces)}:spaces;
}
export function refugeCollisions(spaces){
 return (planM20Refuge(spaces)?.furniture??[]).map(p=>({
  id:p.id,kind:'refuge-furniture',x:p.x,y:p.y,z:p.z,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.08,
 }));
}
export function attachM20Refuge(T,root,spaces,{box,beam,light,mesh,geo,mats,steelSurface}){
 const plan=planM20Refuge(spaces);
 if(!plan)return {ready:Promise.resolve(),stats:()=>({}),dispose(){}};
 const {x,y,z}=plan.room;
 const B=(u,v,n,w,h,d,m)=>box(x+u,y+v,z+n,w,h,d,m);
 // The compact hut sits directly on its existing walk surface. Thin strips only.
 B(.72,.035,0,3.56,.022,1.69,'grate');
 for(const side of [-1,1]){
  B(.72,.035,side*.88,3.56,.026,.057,'steel');
  B(0,1.30,side*2.243,5.25,.164,.069,'steel');
  B(0,.68,side*2.247,5.25,1.06,.062,'aegis');
  for(const u of [-2,-.68,.64,1.96])B(u,.681,side*2.210,.037,1.07,.024,'steel');
 }
 // Trunking is on the wall behind the desk, with a branch to its bottom connector.
 B(-2.635,1.66,0,.071,.104,4.36,'dark');
 // A paper handover board, not a second interactive mission console.
 B(-2.630,2.24,-.56,.102,.89,1.55,'steel');
 B(-2.571,2.24,-.56,.025,.79,1.43,'polymer');
 for(const [n,h,v] of [[-.94,.49,2.24],[-.47,.60,2.22],[-.12,.41,2.27]]){
  B(-2.548,v,n,.018,h,.28,'paper');
  B(-2.535,v+h*.40,n,.009,.027,.207,'steel');
  for(let i=0;i<5;i++)B(-2.535,v+h*.23-i*.053,n+.012,.009,.010,.167-i*.010,'dark');
 }
 B(-2.63,2.07,1.47,.073,.43,.65,'aegis');
 for(let i=0;i<5;i++)B(-2.583,1.99+i*.055,1.47,.022,.023,.47,'steel');
 const cable=(a,b)=>beam(a.map((v,i)=>v+[x,y,z][i]),b.map((v,i)=>v+[x,y,z][i]),.028,'cable','cyl');
 cable([-2.638,1.66,-1.27],[-2.638,.28,-1.27]);
 cable([-2.638,.28,-1.27],[-2.56,.28,-1.27]);
 cable([-2.638,1.66,-1.86],[-2.638,3.27,-1.86]);
 B(-.6,3.27,-1.86,4.06,.13,.256,'steel');
 for(const u of [-2.26,-.77,.76,1.38])B(u,3.376,-1.86,.046,.048,.29,'steel');
 for(const n of [-1.29,1.29]){
  B(-.11,3.26,n,2.15,.22,.11,'steel');
  // Covered task fixtures provide warmer reference points under the concrete slab.
  B(-.84,3.117,n,1.30,.096,.264,'dark');
  B(-.84,3.061,n,1.07,.024,.17,'warm');
  light(x-.84,y+2.99,z+n,0xffd5a5,5.8,5.4);
 }
 const catalog=Object.fromEntries(plan.furniture.map(p=>[p.id,{
  asset:new URL('./assets/m20/refuge-'+p.name+'.pwm.gz',import.meta.url),yaw:Math.PI/2,
 }]));
 const fallback=([p])=>{
  const parts=[];
  const add=(dx,dy,dz,w,h,d,m)=>{
   const o=mesh(geo.box,mats[m],p.x+dx,p.y+dy,p.z+dz);o.scale.set(w,h,d);parts.push(o);
  };
  if(p.name==='radio'){
   add(0,.82,0,.8,.07,1.6,'wood');
   for(const a of [-1,1])for(const b of [-1,1])add(a*.32,.4,b*.73,.064,.8,.064,'steel');
   add(-.12,.96,.34,.45,.21,.68,'dark'); add(.114,.969,.46,.015,.071,.25,'blue');
  }else if(p.name==='chaise'){
   add(0,.46,0,.45,.09,.45,'dark');add(.20,.68,0,.07,.45,.43,'aegis');
   for(const a of [-1,1])for(const b of [-1,1])add(a*.19,.22,b*.19,.048,.44,.048,'steel');
  }else{
   for(const a of [-1,1])for(const b of [-1,1])add(a*.245,.83,b*.65,.063,1.66,.063,'steel');
   for(const h of [.11,.59,1.09,1.63])add(0,h,0,.56,.063,1.36,'steel');
   for(const [h,n] of [[.27,-.32],[.27,.32],[.75,.28],[1.25,-.28]])add(0,h,n,.46,.23,.49,'aegis');
  }
  return {dispose(){for(const o of parts)o.removeFromParent();}};
 };
 return attachArchiveReading(T,root,plan.furniture,fallback,{catalog,steelSurface,fetchTimeout:12000});
}
