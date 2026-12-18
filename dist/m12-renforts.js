import {enemyDurability} from './enemy-combat.js';
import {trooperInit} from './human-combat-ai.js';
import {walkSurfaces,nearRoute,buildCollisions} from './m12-layout.js';

export const TRANSPORT_TIMING=Object.freeze({touchdown:3.2,first:3.85,separation:.64,depart:7.35,end:11.2,interval:16});
export const TRANSPORT_CAPS=Object.freeze({air:8,total:12});
const make=(id,x,y,z,yaw)=>Object.freeze({id,x,y,z,yaw});
export const TRANSPORT_PADS=Object.freeze({
 assaut:Object.freeze([make('cour-nord',42,16,-48,0),make('cour-ouest',39,16,-28,Math.PI/2),make('cour-est',52,16,-31,Math.PI)]),
 relais:Object.freeze([make('relais-ouest',79,12,-33,0),make('relais-sud',79,12,-21,Math.PI/2),make('relais-ext',81,12,-19,-Math.PI/2)])
});
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const ground=(a,u,v)=>({x:a.x+Math.cos(a.yaw)*u+Math.sin(a.yaw)*v,z:a.z-Math.sin(a.yaw)*u+Math.cos(a.yaw)*v,y:a.y});
const blocked=(o,p,r=.36,height=2)=>!o.walkableSurface &&
  Math.abs(p.x-o.x)<o.hx+r && Math.abs(p.z-o.z)<o.hz+r &&
  p.y<(o.y||0)+o.height-.03 && p.y+height>(o.y||0)+.03;
const supported=(p,stage)=>walkSurfaces(p.x,p.z).some(s=>s.id===stage&&Math.abs(s.height-p.y)<.06);
export const disembarkPoint=(pad,index)=>ground(pad,[-.93,.93,-.93,.93][index%4],index<2?4.06:5.24);
export function transportPadClear(pad,stage,obstacles=buildCollisions()){
 if(nearRoute(pad.x,pad.z,pad.y,5.3))return false;
 for(const u of [-2.8,-1.4,0,1.4,2.8])for(const v of [-3.4,-1.7,0,1.7,3.8,5.3]){
  const p=ground(pad,u,v);
  if(!supported(p,stage)||obstacles.some(o=>blocked(o,p,.30,4)))return false;
 }
 return true;
}
export function transportPose(flight,time){
 if(!flight)return null;
 const {pad,startedAt,abortAt}=flight,T=TRANSPORT_TIMING;
 const t=Math.max(0,time-startedAt),launched=abortAt==null?T.depart:Math.max(T.touchdown,abortAt-startedAt);
 const down=ease(t/T.touchdown),up=ease((t-launched)/(T.end-T.depart)),leave=ease((t-launched-.55)/(T.end-T.depart-.55));
 const extend=ease((t-T.touchdown)/.52)*(1-ease((t-launched+.22)/.55));
 const location=ground(pad,0,(1-down)*6.8-leave*8.6);
 return {...location,y:pad.y+(1-down)*(1-down)*15.8+up*15.8,yaw:pad.yaw,
  roll:(1-down)*.055-up*.07,bank:(1-down)*.10,extend,down,up,
  visible:t<launched+T.end-T.depart};
}
const living=(game)=>game.enemies.filter(e=>e.hp>0);
const quota=(game)=>{const a=living(game);return Math.max(0,Math.min(TRANSPORT_CAPS.air-a.filter(e=>e.m12Airborne).length,TRANSPORT_CAPS.total-a.length));};

function spawnHuman(game,pad,p,flight,index){
 const rng=game.random?.bind(game)??Math.random;
 const hp=enemyDurability(12,'trooper',false,.74);
 const target=ground(pad,0,6.1),yaw=Math.atan2(-(target.x-p.x),-(target.z-p.z));
 const e={id:game.nextId++,x:p.x,z:p.z,elevation:p.y,homeHeight:p.y,grounded:true,verticalSpeed:0,form:'trooper',hp,maxHp:hp,
  elite:false,ranged:true,aimHeight:1.32,speed:2.72,tier:6,limpUntil:0,stunnedUntil:0,radius:.45,hitRadius:.42,
  attackTimer:1.35+rng()*.45,phase:rng()*Math.PI*2,
  homeX:p.x,homeZ:p.z,yaw,awareness:'patrol',lastSeenAt:-999,lastKnownX:p.x,lastKnownZ:p.z,lastKnownHeight:p.y,
  patrolAngle:yaw,patrolTimer:.63+rng()*.7,alertedUntil:0,worldBounds:game.traversal?.bounds,worldCanWalk:game.traversal?.canWalk,
  m12Airborne:true,m12TransportId:flight.id,m12LandingSeat:index};
 trooperInit(e,rng);game.enemies.push(e);return e;
}
export function createM12Reinforcements(game,{onLaunch=()=>{},onDeliver=()=>{}}={}){
 let flight=null,nextAt=-Infinity,sequence=0,delivered=0,mustered=0,lastAirborneAt=-Infinity,cache=null;
 const obstacles=()=>game.obstacles??buildCollisions();
 const setClear=(pad,stage)=>{
  const o=obstacles();
  if(!cache||cache.obstacles!==o)cache={obstacles:o,checks:new Map()};
  if(!cache.checks.has(pad.id))cache.checks.set(pad.id,transportPadClear(pad,stage,o));
  return cache.checks.get(pad.id);
 };
 const clearPoint=(p,stage)=>supported(p,stage)&& !obstacles().some(o=>blocked(o,p))&&
   Math.hypot(game.player.x-p.x,game.player.z-p.z)>3.15 &&
   !living(game).some(e=>Math.abs((e.elevation??0)-p.y)<1.9&&Math.hypot(e.x-p.x,e.z-p.z)<1.12);
 function reset(){flight=null;nextAt=-Infinity;sequence=0;delivered=0;mustered=0;lastAirborneAt=-Infinity;cache=null;}
 function launch(stage,now){
  if(quota(game)<2||!TRANSPORT_PADS[stage])return;
  const pads=TRANSPORT_PADS[stage],p=game.player;
  for(let n=0;n<pads.length;n++){
   const pad=pads[(sequence+n)%pads.length];
   if(!setClear(pad,stage)||Math.hypot(pad.x-p.x,pad.z-p.z)<7.3)continue;
   if(living(game).some(e=>Math.abs((e.elevation??0)-pad.y)<3&&Math.hypot(e.x-pad.x,e.z-pad.z)<2.9))continue;
   const seats=Math.min(quota(game),sequence%2===0?3:4);
   flight={id:++sequence,stage,pad,startedAt:now,seats,released:0,landed:0,abortAt:null};
   nextAt=now+TRANSPORT_TIMING.interval;onLaunch(snapshot());return;
  }
  nextAt=now+1.25;
 }
 function snapshot(){return flight?{...flight,elapsed:Math.max(0,game.time-flight.startedAt)}:null;}
 function stats(){return {launched:sequence,delivered,mustered,lastAirborneAt,airborne:living(game).filter(e=>e.m12Airborne).length,flight:snapshot()};}
 function update({stage,relayCut=false,active=true}={}){
  const now=game.time,T=TRANSPORT_TIMING,allowed=!relayCut&&(stage==='assaut'||stage==='relais');
  if(flight){
   if(!allowed&&flight.abortAt==null)flight.abortAt=now;
   const elapsed=now-flight.startedAt,pose=transportPose(flight,now);
   if(!pose?.visible)flight=null;
   else if(allowed&&flight.abortAt==null&&elapsed>=T.first&&elapsed<T.depart+.02&&flight.released<flight.seats&&quota(game)>0){
    // One new soldier per actual frame at most, always at the rear of a visible aircraft.
    const index=flight.released;
    if(elapsed>=T.first+index*T.separation&&now-lastAirborneAt>=T.separation-.006){
     const point=disembarkPoint(flight.pad,index);
     if(clearPoint(point,flight.stage)){
      const e=spawnHuman(game,flight.pad,point,flight,index);
      if(flight.landed++===0)delivered++;
      mustered++;flight.released++;lastAirborneAt=now;onDeliver(e,snapshot());
     }
    }
   }
  }
  if(!flight&&allowed&&active&&now>=nextAt&&Math.hypot(game.player.x-(stage==='assaut'?42:85),game.player.z-(stage==='assaut'?-40:-27))<39)launch(stage,now);
  return snapshot();
 }
 return {reset,update,snapshot,stats};
}
