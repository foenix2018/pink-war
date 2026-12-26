import {dropNanoSalvage} from './nano-forge.js';
import {segmentBox,segmentSphere} from './game-logic.js';
import {BUNKERS} from './m19bis-front-plan.js';
import {height} from './m19bis-layout.js?v=cretes-1';

export const SCOUTS=Object.freeze([
 {id:'rec04-ouest',label:'REC-04 ouest',x:-8,z:-114,scale:1.55,offset:6.25,patrolX:2.4,patrolZ:5.0,pace:.46},
 {id:'rec04-est',label:'REC-04 est',x:10,z:-137,scale:1.38,offset:6.55,patrolX:3.3,patrolZ:4.2,pace:.39},
]);
export const BASTIONS=Object.freeze(BUNKERS.map((b,i)=>({
 id:'bastion-'+(i?'est':'ouest'),label:'Bastion '+(i?'est':'ouest'),
 x:b.x,y:height(b.x,b.z)+b.roof+.32,z:b.z+2.42,scale:1.40
})));

export function scoutRoot(site,t,index){
 const a=t*site.pace+index*2.35,x=site.x+Math.sin(a)*site.patrolX,z=site.z+Math.cos(a)*site.patrolZ;
 return {x,y:height(site.x,site.z)+site.offset+Math.cos(a*1.6)*.52,z};
}

export function createFrontCombat({onHit=()=>{}}={}){
 let active=false,units=[],shots=0,clear=false;
 function reset(cleared=false){
  active=false;clear=cleared;shots=0;
  units=[...SCOUTS.map((site,index)=>({site,index,type:'rec04',max:3})),
         ...BASTIONS.map((site,index)=>({site,index,type:'bastion',max:4}))].map((u,i)=>({
   ...u,body:u.type==='rec04'?scoutRoot(u.site,0,u.index):u.site,hp:cleared?0:u.max,deadAt:cleared?0:null,
   alarm:false,at:null,readyAt:1.1+i*.36,yaw:0
  }));
  for(const u of units)u.lockTarget={
   id:u.site.id,get hp(){return u.hp;},get x(){return u.body.x;},get z(){return u.body.z;},
   get elevation(){return center(u).y-.45;},aimHeight:.45,radius:u.site.scale,
   suit6Exists:()=>active&&units.includes(u)&&u.hp>0,
   suit6Trace:(from,to)=>hitbox(from,to,1.01)?.id===u.site.id
  };
 }
 reset();
 const remaining=()=>units.filter(u=>u.hp>0).length;
 const center=u=>({x:u.body.x,y:u.body.y+u.site.scale*(u.type==='rec04'?1.45:.73),z:u.body.z});
 const snapshot=()=>({active,remaining:remaining(),shots,neutralized:remaining()===0,units:units.map(u=>({
  id:u.site.id,label:u.site.label,type:u.type,hp:u.hp,max:u.max,alarm:u.alarm,at:u.at,deadAt:u.deadAt,body:{...u.body},aim:center(u),yaw:u.yaw
 }))});
 function tick(game,engaged){
  active=engaged&&!clear&&game.state==='playing';
  const time=game.time,p=game.player;
  for(const u of units){
   if(u.hp===0)continue;
   if(u.type==='rec04')u.body=scoutRoot(u.site,time,u.index);
   const from=center(u);
   const to={x:p.x,y:p.elevation+(p.crouched?.58:1.25),z:p.z};
   const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,len=Math.hypot(dx,dy,dz);
   const hint=active&&len<(u.type==='rec04'?24:30)&&!game.blocked(from,to);
   u.alarm=hint;
   if(!hint){u.at=null;continue;}
   u.yaw=Math.atan2(dx,dz);
   if(u.at===null&&time>=u.readyAt)u.at=time+(u.type==='rec04'?1.38:1.58);
   if(u.at===null||time<u.at)continue;
   // The committed pulse uses the engine's own swept collisions and cover.
   const speed=u.type==='rec04'?32:36;
   const bulletId=game.nextId++,discharge=u.type==='rec04'?'scout':'bastion';
   game.bullets.push({id:bulletId,...from,vx:dx/len*speed,vy:dy/len*speed,vz:dz/len*speed,life:2.1,damage:u.type==='rec04'?9:13,
    hostile:true,discharge,form:u.type,weapon:u.type==='rec04'?'rec04-ion':'bastion-pulse',power:1});
   game.event('enemy-shot',{...from,bulletId,discharge,form:u.type,id:u.site.id,weapon:u.type==='rec04'?'rec04-ion':'bastion-pulse'});
   u.readyAt=time+(u.type==='rec04'?2.25:2.75);u.at=null;shots++;
  }
 }
 function hitbox(start,end,near,bullet){
  if(!active||bullet?.hostile)return null;
  let hit=null;for(const u of units){
   if(!u.hp)continue;
   const c=center(u),s=u.site.scale;
   const t=u.type==='rec04'?segmentBox(start,end,{x:c.x,y:c.y-.34*s,z:c.z,hx:1.36*s,hz:.85*s,height:.79*s}):
    segmentSphere(start,end,c,.70*s);
   if(t!==null&&t<near){hit={t,id:u.site.id};near=t;}
  }return hit;
 }
 function impact(target,game){
  const u=units.find(d=>d.site.id===target.id);
  if(!active||!u?.hp)return false;
  u.hp--;if(u.hp===0){
   u.deadAt=game.time;u.alarm=false;u.at=null;
   // These authored actors bypass ArenaGame.damageEnemy; use the same physical loot path.
   const air=u.type==='rec04',x=u.body.x,z=u.body.z+(air?0:1.75);
   dropNanoSalvage(game,{x,z,elevation:air?u.body.y:height(x,z),form:air?'probe':'sentinel',tier:4});
  }
  onHit(u.site.id,game.time,u.hp===0);
  game.event('front-hit',{id:u.site.id,scale:u.site.scale,form:u.type,label:u.site.label,killed:u.hp===0,...center(u)});
  return true;
 }
 return {reset,tick,hitbox,impact,snapshot,remaining,lockTargets:()=>active?units.map(u=>u.lockTarget):[]};
}
