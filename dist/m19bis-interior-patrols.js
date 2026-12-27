import {forgeWalkSurface} from './m19bis-forge-plan.js';
import {basinWalkSurface} from './m19bis-basin-plan.js';
import {tunnelWalk} from './m19bis-tunnel-plan.js';
import {dataWalkSurface} from './m19bis-data-plan.js';
import {thresholdWalk} from './m19bis-threshold-plan.js';

const patrol=(form,x,z)=>Object.freeze({form,x,z});
export const M19_PATROLS=Object.freeze({
 forge:{surface:forgeWalkSurface,units:[patrol('stalker',7,-210.5),patrol('synth',13.5,-233),patrol('stalker',10.7,-228)]},
 basin:{surface:basinWalkSurface,units:[patrol('synth',12.1,-257),patrol('stalker',25.7,-272),patrol('synth',29.5,-278)]},
 tunnel:{surface:tunnelWalk,units:[patrol('stalker',30.7,-314.5),patrol('synth',24.5,-323.8),patrol('stalker',27.3,-327.1)]},
 data:{surface:dataWalkSurface,units:[patrol('synth',79,-348.4),patrol('stalker',116,-353.8),patrol('synth',123,-339.2)]},
 threshold:{surface:thresholdWalk,units:[patrol('stalker',222,-345.9),patrol('synth',247,-342.55),patrol('synth',259,-346.5)]}
});
export function m19PatrolPhase(s){
 if(s.factoryDone&&!s.thresholdDone)return 'threshold';
 if(s.ascentDone&&!s.cathedralDone)return 'data';
 if(s.basinDone&&!s.tunnelDone)return 'tunnel';
 if(s.forgeDone&&!s.basinDone)return 'basin';
 if(s.railDone&&!s.forgeDone)return 'forge';
 return null;
}
export function patrolSpace(spec,surface,obstacles){
 const floor=surface(spec.x,spec.z);if(!floor)return null;
 const y=floor.height,r=.66;
 return obstacles.some(o=>!o.walkableSurface&&!o.groundSurface&&o.y<y+1.55&&o.y+o.height>y+.11&&
  Math.abs(o.x-spec.x)<o.hx+r&&Math.abs(o.z-spec.z)<o.hz+r)?null:floor;
}
export function createM19Patrols({compact=false}={}){
 const max=compact?2:3;
 let phase=null,seen=new Set(),ids=new Set();
 function reset(game){
  if(ids.size)game.enemies=game.enemies.filter(e=>!ids.has(e.id));
  phase=null;seen.clear();ids.clear();
 }
 function step(game,flags){
  const next=m19PatrolPhase(flags);
  if(next!==phase){reset(game);phase=next;}
  if(!phase||game.state!=='playing')return;
  const patrols=M19_PATROLS[phase],p=game.player;
  let live=game.enemies.filter(e=>ids.has(e.id)&&e.hp>0).length;
  for(const [i,s] of patrols.units.entries()){
   if(live>=max)break;
   if(seen.has(i))continue;
   const floor=patrolSpace(s,patrols.surface,game.obstacles);
   if(!floor||Math.abs(p.elevation-floor.height)>3.4||Math.hypot(s.x-p.x,s.z-p.z)>28)continue;
   // If the player cuts a corner, keep the deployment outside arm's reach.
   if(Math.hypot(s.x-p.x,s.z-p.z)<4)continue;
   const y=floor.height,ranged=s.form==='synth',id=game.nextId++;
   const hp=ranged?106:119;
   const e={id,n19Patrol:phase,form:s.form,ranged,elite:false,x:s.x,z:s.z,elevation:y,homeHeight:y,
    homeX:s.x,homeZ:s.z,grounded:true,verticalSpeed:0,radius:.63,hitRadius:.76,aimHeight:ranged?1.32:1.04,
    hp,maxHp:hp,tier:2,speed:ranged?1.54:1.78,limpUntil:0,stunnedUntil:0,phase:i,
    attackTimer:1.38+i*.23,awareness:'patrol',lastSeenAt:-999,lastKnownX:s.x,lastKnownZ:s.z,lastKnownHeight:y,
    patrolAngle:0,patrolTimer:1.3,alertedUntil:0,worldBounds:game.traversal?.bounds,yaw:phase==='data'||phase==='threshold'?-Math.PI/2:0};
   game.enemies.push(e);ids.add(id);seen.add(i);++live;game.event('spawn',{id,form:e.form,x:e.x,z:e.z,y:y+e.aimHeight});
  }
 }
 return {step,reset,snapshot:game=>({phase,max,remaining:game.enemies.filter(e=>ids.has(e.id)&&e.hp>0).length,
  units:game.enemies.filter(e=>ids.has(e.id)).map(({id,form,hp,x,z,elevation,aimHeight})=>({id,form,hp,x,z,elevation,aimHeight}))})};
}
