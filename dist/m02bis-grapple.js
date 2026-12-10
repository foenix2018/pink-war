import {GRAPPLE,createGrappleState,grappleAttached,toggleGrapple,releaseGrapple} from './grapple-logic.js';
import {m02bisReboundWalls} from './m02bis-structure.js';
import {m02bisMoveClear} from './m02bis-mobility.js?v=paroi-2';
import {move} from './m02bis-world.js?v=mobility-1';

export function createM02bisGrapple(hero,p,a,{stage=()=>0,gates=()=>[],enabled=()=>true,hp=()=>100,verified=null,event=()=>{}}={}){
 const player={x:0,z:0,elevation:0,yaw:0,hp:100};
 const game={characterId:hero,time:0,grappleEnabled:true,state:'playing',player,get nanoStats(){const stats=typeof verified==='function'?verified():verified;return stats?.grappleRange&&stats?.grappleSpeed?{grappleRange:stats.grappleRange,grappleSpeed:stats.grappleSpeed}:undefined;},grapple:createGrappleState(),event,obstacles:[]};
 const sync=()=>Object.assign(player,{x:p.x,z:p.z,elevation:p.y+a.elevation,yaw:p.yaw,crouched:a.crouched,hp:hp(),grounded:a.grounded});
 const release=reason=>releaseGrapple(game,{reason});
 const blockers=()=>m02bisReboundWalls(p,stage());
 function attempt(q,x,z,height){
  // The actual preview walk mesh is authoritative. Both horizontal axes and
  // ceilings must have a continuous path, and the cable can't change deck.
  const floor=q.y;
  move(q,x-q.x,z-q.z,...gates(),(u,v,y)=>Math.abs(y-floor)<.02&&m02bisMoveClear({...a,elevation:height},stage(),u,v,y));
  return Math.hypot(x-q.x,z-q.z)<.02;
 }
 function pullTarget(g){
  return {x:g.anchor.x+g.anchor.normal.x*GRAPPLE.clearance,z:g.anchor.z+g.anchor.normal.z*GRAPPLE.clearance,
   h:Math.max(0,g.anchor.y-p.y-(a.crouched?.95:1.3))};
 }
 function routeClear(target){
  const q={x:p.x,z:p.z,y:p.y};
  const dist=Math.hypot(target.x-p.x,target.z-p.z,target.h-a.elevation),n=Math.max(1,Math.ceil(dist/.18));
  for(let i=1;i<=n;i++){
   const k=i/n,h=a.elevation+(target.h-a.elevation)*k;
   if(!attempt(q,p.x+(target.x-p.x)*k,p.z+(target.z-p.z)*k,h)||!m02bisMoveClear({...a,elevation:h},stage(),q.x,q.z,q.y))return false;
  }
  return true;
 }
 game.toggleGrapple=()=>{
  if(!enabled()||hp()<=0)return false;
  sync();
  if(grappleAttached(game.grapple))return release('manual');
  game.obstacles=blockers();
  if(!toggleGrapple(game))return false;
  if(!routeClear(pullTarget(game.grapple))){
   release('path-closed');game.grapple.lastError='Trajet bloqué';game.grapple.errorAt=game.time;return false;
  }
  a.jumpImpulseX=a.jumpImpulseZ=0;a.jetpackArmed=a.jetpackActive=false;
  a.sliding=false;a.slideTravel=null;
  return true;
 };
 function tick(dt,{jumpPressed=false,paused=false}={}){
  game.time+=Math.max(0,dt);
  sync();
  if(paused||!enabled()||hp()<=0){release('paused');return false;}
  const g=game.grapple;if(!grappleAttached(g))return false;
  if(jumpPressed){
   if(g.phase==='flying'){release('cancel');return false;}
   releaseGrapple(game,{jump:true});
   a.verticalSpeed=g.velocity.y;a.grounded=false;a.airJumps=1;
   a.jumpImpulseX=g.velocity.x;a.jumpImpulseZ=g.velocity.z;a.jumpHeld=true;
   // The preview's ballistic mode applies the same world sweep after launch.
   g.phase='idle';return true;
  }
  if(!blockers().includes(game.grappleCollider)){release('sector');return false;}
  if(g.phase==='flying'){
   if(game.time<g.arrivesAt)return false;
   g.phase='pull';event('grapple-latch');
  }
  const b=pullTarget(g),dx=b.x-p.x,dz=b.z-p.z,dy=b.h-a.elevation,d=Math.hypot(dx,dz,dy);
  if(d<.035){g.phase='hold';return true;}
  const s=Math.min(1,Math.min(GRAPPLE.pullSpeed*(game.nanoStats?.grappleSpeed||1),Math.max(2,d*9))*dt/d);
  const old={x:p.x,z:p.z,y:p.y},h=a.elevation+dy*s;
  if(!attempt(p,old.x+dx*s,old.z+dz*s,h)||!m02bisMoveClear({...a,elevation:h},stage(),p.x,p.z,p.y)){
   Object.assign(p,old);release('path-closed');return false;
  }
  a.elevation=h;a.grounded=false;a.verticalSpeed=0;
  g.velocity={x:dx*s/Math.max(.001,dt),y:dy*s/Math.max(.001,dt),z:dz*s/Math.max(.001,dt)};
  sync();return true;
 }
 return {game,tick,sync,reset(){game.grapple=createGrappleState();game.grappleCollider=null;}};
}
