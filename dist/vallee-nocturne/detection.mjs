import {getPath} from './trajet.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function createDetectors(cfg){
 return cfg.tours.map((q,i)=>({id:'sentry-vallee-'+(i+1),x:q.x,y:q.socle+q.hauteur+.71,z:-q.y,
  yaw:0,phase:.23+i*.27,period:8.6+i*.56,charge:0,hp:320,hitAt:-99,lockAt:null,target:null,contact:false,rayAt:-1}));
}
export function tickDetectors(cfg,units,p,time,dt,blocked){
 dt=clamp(dt,0,.1);
 for(const u of units){
  const z=u.z+15*Math.sin((time/u.period+u.phase)*2*Math.PI),[x,h]=getPath(cfg.points,z);
  u.sweep={x,y:h+.065,z};const ox=u.x,oy=u.y+1.79,oz=u.z;
  const dx=x-ox,dy=h-oy,dz=z-oz; const mag=Math.hypot(dx,dy,dz);
  const a={x:ox,y:oy,z:oz},b={x:p.x,y:p.y+1.16,z:p.z};
  const px=b.x-ox,py=b.y-oy,pz=b.z-oz,pm=Math.hypot(px,py,pz);
  const inFan=p.state==='walk'&&pm>0&&pm<49&&(dx*px+dy*py+dz*pz)/(pm*mag)>(u.charge>0?.94:.975);
  if(inFan&&time>=u.rayAt){u.contact=!blocked(a,b);u.rayAt=time+.072;}
  if(!inFan){u.contact=false;u.rayAt=time;}
  u.charge=clamp(u.charge+(u.contact?dt/.42:-dt/.53),0,1);
  if(u.contact&&u.charge>=1)u.lockAt=u.lockAt??time;
  if(!u.contact&&u.charge<=.12)u.lockAt=null;
  u.target=u.contact&&u.charge>.10?b:u.sweep;
  u.yaw=Math.atan2(u.target.x-u.x,u.target.z-u.z);
 }
 return units.some(u=>u.lockAt!==null&&u.contact);
}
