import {moveInArena,segmentBox,segmentSphere} from './game-logic.js';
import {BASTION_ARENA} from './m10-bastion-arena.js?v=1';

// The fictional HELIX quay guardian has a dedicated model, damage zones, and
// combat rules. Units in the other missions keep the stock enemy behaviour.
export const BASTION_RX=Object.freeze({
 name:'BASTION-RX',maxHp:28000,...BASTION_ARENA.boss,y:12,minX:75.35,maxX:94.12,minZ:-77.62,maxZ:-48.38,
 kneeDamage:920,reactorSeconds:7.5,waveSpeed:14,waveRadius:10.4,
});
export const BASTION_PHASE=Object.freeze({
 siege:'Contourne le bouclier · radiateurs dorsaux',
 rupture:'Vise les deux genoux hydrauliques',
 reactor:'Réacteur exposé · tire au centre',
 berserk:'Bouclier largué · saute par-dessus les ondes',
});
const SHIELD={zone:'shield',x:-1.04,y:1.44,z:-.91,hx:.71,hz:.27,height:2.28};
const VOLUMES=Object.freeze([
 {zone:'thorax',x:0,y:1.76,z:0,hx:.68,hz:.49,height:1.02},
 {zone:'head',x:0,y:2.84,z:-.1,r:.28},
 {zone:'radiatorL',x:-.43,y:2.24,z:.51,hx:.205,hz:.19,height:.74},
 {zone:'radiatorR',x:.43,y:2.24,z:.51,hx:.205,hz:.19,height:.74},
 {zone:'shoulderL',x:-.90,y:2.38,z:.03,r:.35},
 {zone:'shoulderR',x:.90,y:2.38,z:.03,r:.35},
 {zone:'hydraulicL',x:-.46,y:.98,z:-.13,r:.245},
 {zone:'hydraulicR',x:.46,y:.98,z:-.13,r:.245},
 {zone:'footL',x:-.69,y:.19,z:.04,hx:.34,hz:.45,height:.39},
 {zone:'footR',x:.69,y:.19,z:-.28,hx:.34,hz:.45,height:.39},
]);
const REACTOR=Object.freeze({zone:'reactor',x:0,y:1.88,z:-.59,r:.315});
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const phaseAt=e=>e.hp>e.maxHp*.70?1:e.hp>e.maxHp*.35?2:3;
const local=(p,e)=>{
 const x=p.x-e.x,z=p.z-e.z,c=Math.cos(e.yaw||0),s=Math.sin(e.yaw||0);
 return {x:x*c-z*s,y:p.y-e.elevation,z:x*s+z*c};
};
const world=(p,e)=>{
 const c=Math.cos(e.yaw||0),s=Math.sin(e.yaw||0);
 return{x:e.x+p.x*c+p.z*s,y:e.elevation+p.y,z:e.z-p.x*s+p.z*c};
};
const leftLeg=new Set(['hydraulicL','footL']),rightLeg=new Set(['hydraulicR','footR']);
const radiator=new Set(['radiatorL','radiatorR']);
function currentVolumes(e){
 // A stagger lowers the actual torso and radiator volumes, not just the animation.
 const drop=e.rx.reactorOpen ? .27 : 0;
 const volumes=drop?VOLUMES.map(v=>v.y>1.3?{...v,y:v.y-drop}:v):VOLUMES;
 const shield=e.rx.reactorOpen?{...SHIELD,x:-1.64,z:.05,y:SHIELD.y-.10}:SHIELD;
 return [...volumes,...(e.rx.phase!==3?[shield]:[]),...(e.rx.reactorOpen?[{...REACTOR,y:REACTOR.y-drop}]:[])];
}
export function traceBastionHit(a,b,e){
 const start=local(a,e),end=local(b,e);let hit=null;
 for(const v of currentVolumes(e)){
   const t=v.r?segmentSphere(start,end,v,v.r):segmentBox(start,end,{...v,y:v.y-v.height*.5});
   if(t!==null&&t>=0&&t<=1&&(!hit||t<hit.t))hit={t,zone:v.zone,multiplier:1};
 }
 return hit;
}
function resetAttack(e,now,delay){
 e.rx.windup=null;e.rx.waveAt=null;e.rx.nextAt=now+delay;e.motionX=e.motionZ=0;
}
function setPhase(e,phase,game,notice){
 const rx=e.rx;if(phase<=rx.phase)return;
 rx.phase=phase;rx.changedAt=game.time;rx.reactorOpen=false;rx.reactorUntil=0;
 resetAttack(e,game.time,phase===3?1.9:1.3);
 notice(phase===2?'BASTION-RX · HYDRAULIQUES À DÉCOUVERT':'BASTION-RX · BOUCLIER LARGUÉ — ONDES AU SOL');
 game.event?.('enemy-melee-windup',{id:e.id,form:'bulwark',x:e.x,y:e.elevation+1.5,z:e.z});
}
export function resolveBastionDamage({game,target:e,amount,at,zone,source},notice=()=>{}){
 if(!Number.isFinite(amount)||amount<=0)return 0;
 const rx=e.rx,p=rx.phase,from=source&&Number.isFinite(source.x)&&Number.isFinite(source.z)?local({x:source.x,y:e.elevation,z:source.z},e):null;
 if (p===1){
  const front=from?from.z<-.16*Math.hypot(from.x,from.z):true;
  const exposed=radiator.has(zone)&&!front;
  if(exposed)rx.hitRadiators[zone]=true;
  const boundary=e.maxHp*.70;
  const scaled=amount*(exposed ? 2.45 : (zone==='shield'||front) ? .065 : .38);
  // Don't skip the rear-panel read by exhausting the shield from the front.
  const allowed=Math.max(0,e.hp-boundary-((rx.hitRadiators.radiatorL||rx.hitRadiators.radiatorR)?0:.01));
  if(scaled>=e.hp-boundary&&(rx.hitRadiators.radiatorL||rx.hitRadiators.radiatorR))setPhase(e,2,game,notice);
  return Math.min(allowed,scaled);
 }
 if(p===2){
  if(rx.reactorOpen&&zone==='reactor'){
   const allowed=Math.max(0,e.hp-e.maxHp*.35);
   const dealt=Math.min(allowed,amount*3.25);
   if(dealt>=allowed)setPhase(e,3,game,notice);
   return dealt;
  }
  if(!rx.reactorOpen&&(zone==='hydraulicL'||zone==='hydraulicR')){
   rx.knees[zone]=Math.max(0,rx.knees[zone]-amount*1.35);
   if(!rx.knees.hydraulicL&&!rx.knees.hydraulicR){
    resetAttack(e,game.time,BASTION_RX.reactorSeconds+1.3);
    rx.reactorUntil=game.time+BASTION_RX.reactorSeconds;rx.reactorOpen=true;
    notice('BASTION-RX · RÉACTEUR EXPOSÉ');
   }
  }
  // Armor can be chipped but can't bypass the reactor window.
  const scaled=(leftLeg.has(zone)||rightLeg.has(zone)) ? .52 : zone==='shield' ? .045 : .26;
  return Math.min(Math.max(0,e.hp-e.maxHp*.35-.01),amount*scaled);
 }
 return amount*(zone==='head'?1.8:zone==='thorax'?1.18:.88);
}
function face(e,dx,dz,maxTurn){
 const wanted=Math.atan2(-dx,-dz);
 const diff=Math.atan2(Math.sin(wanted-e.yaw),Math.cos(wanted-e.yaw));
 e.yaw+=clamp(diff,-maxTurn,maxTurn);
}
function launch(e,game,w){
 // Three of the eight shoulder ports fire per salvo.
 for(const [side,spread] of [[.72,-.045],[.91,0],[1.30,.045]]){
  const origin=world({x:side,y:2.85,z:-.32},e);
  if(game.blocked?.(origin,w.target))continue;
  const dx=w.target.x-origin.x,dy=w.target.y-origin.y,dz=w.target.z-origin.z;
  const n=Math.hypot(dx,dy,dz)||1, c=Math.cos(spread),s=Math.sin(spread), speed=40;
  const bulletId=game.nextId++;
  game.bullets.push({...origin,id:bulletId,vx:(dx*c+dz*s)/n*speed,vy:dy/n*speed,vz:(dz*c-dx*s)/n*speed,
    originX:origin.x,originY:origin.y,originZ:origin.z,life:2,damage:e.rx.phase===1?10:12,hostile:true,
    form:'bulwark',weapon:'enemy',splash:0});
  game.event?.('enemy-shot',{...origin,form:'bulwark',id:e.id,weapon:'enemy',bulletId});
 }
}
export function stepBastion(e,game,dt,notice=()=>{}){
 const rx=e.rx,now=game.time,p=game.player;
 if(rx.reactorOpen&&now>=rx.reactorUntil){
  rx.reactorOpen=false;rx.knees={hydraulicL:BASTION_RX.kneeDamage,hydraulicR:BASTION_RX.kneeDamage};
  notice('BASTION-RX · RÉACTEUR REFERMÉ');
 }
 if(rx.reactorOpen)return;
 const dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz)||.001,deltaY=p.elevation-e.elevation;
 if(rx.waveAt!==null){
   const radius=(now-rx.waveAt)*BASTION_RX.waveSpeed,previous=(now-dt-rx.waveAt)*BASTION_RX.waveSpeed;
   const source={x:e.x,y:e.elevation+.45,z:e.z},target={x:p.x,y:p.elevation+.42,z:p.z};
   if(radius<=BASTION_RX.waveRadius+.72&&!rx.waveHit&&Math.abs(deltaY)<.73&&dist<=radius+.72&&dist>=previous-.45&&!game.blocked?.(source,target)){
    rx.waveHit=true;game.damage(19,e);
   }
   if(radius>=BASTION_RX.waveRadius){rx.waveAt=null;rx.nextAt=now+.9;}
   return;
 }
 if(rx.windup){
  const w=rx.windup;if(now<w.until)return;
  rx.windup=null;rx.nextAt=now+(rx.phase===1?1.30:1.02);
  if(w.kind==='burst'){launch(e,game,w);}
  else if(w.kind==='shock'){
   rx.waveAt=now;rx.waveHit=false;
   game.event?.('enemy-melee',{id:e.id,form:'bulwark',x:e.x,y:e.elevation+.2,z:e.z});
  }else if(dist<3.65&&Math.abs(deltaY)<1.02&&!game.blocked?.({x:e.x,y:e.elevation+1,z:e.z},{x:p.x,y:p.elevation+1,z:p.z})){
   game.event?.('enemy-melee',{id:e.id,form:'bulwark',x:e.x,y:e.elevation+1,z:e.z});game.damage(20,e);
  }
  return;
 }
 if(Math.abs(deltaY)>3.6||p.x<73||dist>27)return;
 face(e,dx,dz,dt*(rx.phase===3?1.08:.62));
 if(now<rx.nextAt)return; // readable recovery: don't track translation the instant a volley lands
 const aim={x:p.x,y:p.elevation+(p.crouched?.73:1.25),z:p.z};
 const seen=!game.blocked?.(world({x:0,y:1.8,z:-.31},e),aim);
 let kind=null;
 if(seen){
   if(rx.phase===3&&dist<13)kind='shock';
   else if(dist<3.1)kind='hammer';
   else if(rx.phase!==3&&dist>=4&&dist<20)kind='burst';
 }
 if(kind){
  rx.windup={kind,began:now,until:now+(kind==='shock'?1.12:kind==='hammer'?.92:1),target:aim};
  game.event?.('enemy-melee-windup',{id:e.id,form:'bulwark',x:e.x,y:e.elevation+1.3,z:e.z});
  if(kind==='shock')notice('BASTION-RX · ONDE IMMINENTE — SAUTE OU ÉLOIGNE-TOI');
  e.motionX=e.motionZ=0;return;
 }
 if(dist<2.6)return;
 const speed=rx.phase===3?2.6:1.50,ox=e.x,oz=e.z;
 moveInArena(e,dx/dist*speed*dt,dz/dist*speed*dt,e.radius,game.obstacles||[]);
 e.x=clamp(e.x,BASTION_RX.minX,BASTION_RX.maxX);e.z=clamp(e.z,BASTION_RX.minZ,BASTION_RX.maxZ);
 e.motionX=(e.x-ox)/Math.max(dt,.001);e.motionZ=(e.z-oz)/Math.max(dt,.001);
}
export function configureBastionRx(e,game,{phase=1,notice=()=>{}}={}){
 const safePhase=clamp(Math.trunc(phase)||1,1,3);
 Object.assign(e,{bastionRx:true,boss:BASTION_RX.name,elite:true,ranged:false,aimHeight:1.92,radius:1.12,hitRadius:1.52,elevation:BASTION_RX.y,
  homeHeight:BASTION_RX.y,bodyHeight:3.18,yaw:1.24,form:'bulwark',noProjectedShield:true,shield:0,shieldCapacity:0,
  maxHp:BASTION_RX.maxHp,hp:BASTION_RX.maxHp*(safePhase===1?1:safePhase===2 ? .70 : .35)});
 e.rx={phase:safePhase,changedAt:game.time,reactorOpen:false,reactorUntil:0,hitRadiators:{},
  knees:{hydraulicL:BASTION_RX.kneeDamage,hydraulicR:BASTION_RX.kneeDamage},windup:null,nextAt:game.time+2.25,waveAt:null,waveHit:false};
 e.traceCustomHit=(a,b)=>traceBastionHit(a,b,e);
 e.resolveBossDamage=ctx=>resolveBastionDamage(ctx,notice);
 e.stepCustom=(g,dt)=>stepBastion(e,g,dt,notice);
 return e;
}
export function bastionStatus(e){
 if(!e?.rx||e.arrivalPending)return null;
 const rx=e.rx,phase=rx.phase;
 const detail=phase===1?BASTION_PHASE.siege:phase===3?BASTION_PHASE.berserk:rx.reactorOpen?BASTION_PHASE.reactor:BASTION_PHASE.rupture;
 return{name:BASTION_RX.name,hp:e.hp,maxHp:e.maxHp,phase,detail,reactorOpen:rx.reactorOpen};
}
