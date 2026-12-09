import {CERBERE_ARENA,isCerbereArena} from './m05-cerbere-arena.js?v=m05-arena-1';
import {moveInArena,segmentSphere} from './game-logic.js';

export const CERBERE=Object.freeze({
 name:'CERBÈRE-Ω',hp:12000,p1:8400,p2:3600,legCap:1800,
 x:74.15,z:81.32,spawn:[{x:69.30,z:75.45},{x:69.95,z:88.26}],
 bounds:{x0:CERBERE_ARENA.minX+1.12,x1:CERBERE_ARENA.maxX-1.12,z0:CERBERE_ARENA.minZ+1.12,z1:CERBERE_ARENA.maxZ-1.12}
});
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
export const cerbereStage=e=>e.hp>CERBERE.p1?1:e.hp>CERBERE.p2?2:3;
const slots=Object.freeze([
 ['limb-left',-.859,.49,-1.13,.292],['limb-right',.859,.49,-1.13,.292],
 ['armor',0,1.56,-.39,.60],['armor',0,1.45,.52,.62],['armor',0,1.57,-1.58,.43],
 ['armor',-.77,.59,.97,.33],['armor',.77,.59,.97,.33],
]);
export function cerbereWeakSlots(e,time){
 const f=cerbereStage(e),down=(e.cerbereOpenUntil||0)>time;
 return f===1?slots:
  [...slots.slice(2),...(down?[[f===2?'belly':'core',0,f===2?.56:.70,-.82,f===2?.50:.49]]:[])];
}
export function attachCerbere(e,{game,dronesAlive=()=>0,notify=()=>{},onPhase=()=>{},phase=1}){
 const hp=phase===3?CERBERE.p2:phase===2?CERBERE.p1:CERBERE.hp;
 Object.assign(e,{cerbere:true,boss:CERBERE.name,form:'scuttler',elite:true,ranged:false,aimHeight:1.55,
  hp,maxHp:CERBERE.hp,tier:3,radius:1.03,hitRadius:1.22,shield:0,shieldCapacity:0,
  x:CERBERE.x,z:CERBERE.z,elevation:0,homeX:CERBERE.x,homeZ:CERBERE.z,homeHeight:0,
  worldBounds:{min:-94,max:94},awareness:'engaged',arrivalPending:false,arrivalVisible:true,
  grounded:true,verticalSpeed:0,cerbereMode:'track',cerbereAt:game.time+2.25,cerbereOpenUntil:0,cerbereLeg:[phase>1?CERBERE.legCap:0,phase>1?CERBERE.legCap:0]});
 e.traceCustomHit=(from,to)=>{
  const c=Math.cos(e.yaw||0),s=Math.sin(e.yaw||0);let nearest=null;
  for(const [zone,x,y,z,r] of cerbereWeakSlots(e,game.time)){
   const t=segmentSphere(from,to,{x:e.x+c*x+s*z,y:(e.elevation||0)+y,z:e.z-s*x+c*z},r);
   if(t!==null&&(!nearest||t<nearest.t))nearest={zone,t,multiplier:1};
  }
  return nearest;
 };
 e.resolveBossDamage=({game,target,amount,zone})=>{
  const f=cerbereStage(target);
  let result=0;
  if(f===1&&dronesAlive()===0&&(zone==='limb-left'||zone==='limb-right')){
   const i=zone==='limb-left'?0:1,remaining=CERBERE.legCap-e.cerbereLeg[i];
   result=Math.min(remaining,amount*1.35,target.hp-CERBERE.p1);e.cerbereLeg[i]+=result;
  }
  if(f===2&&zone==='belly'&&game.time<e.cerbereOpenUntil)result=Math.min(amount*2.15,target.hp-CERBERE.p2);
  if(f===3&&zone==='core'&&game.time<e.cerbereOpenUntil)result=amount*2.6;
  if(result>0&&f<3&&((f===1&&target.hp-result<=CERBERE.p1)||(f===2&&target.hp-result<=CERBERE.p2))){
   const next=f+1;onPhase(next);
   e.cerbereMode='track';e.cerbereAt=game.time+1.5;e.cerbereOpenUntil=0;
   notify(next===2?'CERBÈRE CHANCELLE · ESQUIVE SA CHARGE ET VISE SOUS LE VENTRE':'RÉACTEUR À NU · ESQUIVE LA CHARGE, PUIS VISE LE CŒUR');
  }
  return result;
 };
 e.stepCustom=(g,dt)=>{
  const p=g.player,q=CERBERE.bounds,t=g.time,f=cerbereStage(e);
  const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz),backup={x:e.x,z:e.z};
  const inside=isCerbereArena(p.x,p.z);
  if(e.cerbereMode==='down'&&t>=e.cerbereAt){e.cerbereMode='track';e.cerbereAt=t+1.78;}
  if(e.cerbereMode==='track'){
   if(inside&&d>.08){
    e.yaw=Math.atan2(-dx,-dz);
    if(d>3.1)moveInArena(e,dx/d*dt*(f===1?2.45:3.0),dz/d*dt*(f===1?2.45:3.0),e.radius,g.obstacles);
    if(t>=e.cerbereAt&&d<14.2){
     e.cerbereMode='warn';e.cerbereAt=t+(f===1?.93:f===2?.78:.62);
     e.cerbereDX=dx/d;e.cerbereDZ=dz/d;e.cerbereChargeHit=false;
     notify('CERBÈRE · CHARGE IMMINENTE');
    }
   }
  }else if(e.cerbereMode==='warn'&&t>=e.cerbereAt){
   e.cerbereMode='charge';e.cerbereAt=t+(f===1?.87:f===2?.81:.70);
  }else if(e.cerbereMode==='charge'){
   const speed=f===1?10.3:f===2?13.5:15.0;
   moveInArena(e,e.cerbereDX*speed*dt,e.cerbereDZ*speed*dt,e.radius,g.obstacles);
   e.x=limit(e.x,q.x0,q.x1);e.z=limit(e.z,q.z0,q.z1);
   const liveDist=Math.hypot(p.x-e.x,p.z-e.z);
   if(!e.cerbereChargeHit&&inside&&liveDist<1.53&&Math.abs((p.elevation||0)-(e.elevation||0))<1.15
     &&!g.blocked?.({x:e.x,y:.76,z:e.z},{x:p.x,y:.8,z:p.z})){
    e.cerbereChargeHit=true;g.damage(f===1?22:f===2?27:33);
   }
   if(t>=e.cerbereAt||Math.hypot(e.x-backup.x,e.z-backup.z)<(.09*dt)){
    e.cerbereMode='down';e.cerbereAt=t+(f===1?1.33:f===2?4.7:4.15);
    if(f>1){e.cerbereOpenUntil=e.cerbereAt;notify(f===2?'BLINDAGE VENTRAL OUVERT':'CŒUR EXPOSÉ');}
   }
  }
  e.x=limit(e.x,q.x0,q.x1);e.z=limit(e.z,q.z0,q.z1);
  e.motionX=(e.x-backup.x)/Math.max(dt,.001);e.motionZ=(e.z-backup.z)/Math.max(dt,.001);
  e.awareness='engaged';e.lastSeenAt=t;e.phase=(e.phase||0)+dt*Math.min(11,2+Math.hypot(e.motionX,e.motionZ)*1.5);
 };
 return e;
}
