// Soldats d'ORDRE placés dans les niveaux de la campagne. Avant : un poste, 8 m de vue, quelques pas autour de la chaise.
// Maintenant chaque soldat rejoint l'escouade commune (enemy-squad-mind.js) avec les robots : contact transmis par radio,
// appui, débordement, tir de couverture, grenade, fouille, repli quand il est blessé. Il quitte sa pièce, change de niveau
// de sol par les pentes et les marches, et revient à son poste par le chemin qu'il a pris.
// Le module décide et déplace ; le dessin, la chute et le butin restent dans m08-augmented-guards.js.
import {grenadeAvoidance,mobileCoverOrder,npcCoverEligible} from './tactical-enemies.js';
import {clearSquadFiringLane} from './enemy-squads.js';
import {floorNear} from './enemy-squad-mind.js';
import {segmentBox} from './world-collision.js';

export const GUARD_SOLDIER=Object.freeze({
 introduction:Object.freeze({sight:22,notice:.95,aim:.80,rest:2.0,burst:2,damage:4.5,spread:.052,hp:46,walk:.80,run:3.0,memory:12,grenades:0,shooters:1}),
 janus:Object.freeze({sight:26,notice:.70,aim:.62,rest:1.65,burst:3,damage:5,spread:.042,hp:66,walk:.90,run:3.4,memory:16,grenades:1,shooters:2}),
 siege:Object.freeze({sight:28,notice:.55,aim:.52,rest:1.40,burst:3,damage:6,spread:.036,hp:84,walk:.95,run:3.7,memory:20,grenades:1,shooters:2})
});
export const guardSoldierProfile=level=>level<=5?GUARD_SOLDIER.introduction:level>=15?GUARD_SOLDIER.siege:GUARD_SOLDIER.janus;
const SHOT_SPEED=24,GAP=.17,MAGAZINE=24,RELOAD=2.2,STEP=.42;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Une balle visible, avec la dispersion d'un tireur : elle suit les mêmes collisions et le même bouclier que les autres.
export function soldierShot(game,from,to,{damage=5,spread=.04,form='ordre-humain'}={}){
 if(!game||game.state!=='playing')return false;
 const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,n=Math.hypot(x,y,z);if(n<.37||n>34)return false;
 const side=(game.random()+game.random()-1)*spread,up=(game.random()+game.random()-1)*spread*.6;
 const dx=x/n-z/n*side,dz=z/n+x/n*side,dy=y/n+up,m=Math.hypot(dx,dy,dz),id=game.nextId++;
 game.bullets.push({id,...from,vx:dx/m*SHOT_SPEED,vy:dy/m*SHOT_SPEED,vz:dz/m*SHOT_SPEED,hostile:true,weapon:'enemy',form,discharge:'pulse',life:1.7,damage,power:1});
 game.event('enemy-shot',{...from,form,weapon:'enemy',bulletId:id,discharge:'pulse'});
 return true;
}

// `game` peut arriver plus tard (bind) : certains niveaux créent leurs postes avant leur partie.
export function createGuardSquad(game,{profile=GUARD_SOLDIER.janus,open,seed=0}={}){
 const crew=[],bursts=new Map();let lastBurst=-99;
 const others=()=>game.enemies||[];
 const enlist=e=>{const list=game.squadRecruits??=[];if(!list.includes(e))list.push(e);};
 const dismiss=e=>{const list=game?.squadRecruits,i=list?list.indexOf(e):-1;if(i>=0)list.splice(i,1);};
 // Au plus `shooters` soldats tirent ensemble : on entend un groupe, pas un peloton d'exécution.
 function mayBurst(id,t){
  for(const [k,until] of bursts)if(until<t)bursts.delete(k);
  if(bursts.has(id)||bursts.size>=profile.shooters||t-lastBurst<.32)return false;
  lastBurst=t;bursts.set(id,t+profile.burst*GAP+.35);return true;
 }
 function sight(p,player,wall,alerted){
  if(!player)return false;
  const dx=player.x-p.x,dz=player.z-p.z,dy=(player.elevation||0)-p.y,d=Math.hypot(dx,dz);
  if(d>profile.sight*(player.crouched&&!alerted?.72:1)||Math.abs(dy)>9)return false;
  const off=Math.abs(wrap(Math.atan2(dx,dz)-p.yaw));
  if(off>(alerted?1.75:1.12)&&d>(player.crouched?1.3:2.8))return false;
  const eye={x:p.x,y:p.y+1.52-.46*(p.crouchBlend||0),z:p.z};
  return !wall?.(eye,{x:player.x,y:(player.elevation||0)+(player.crouched?.98:1.34),z:player.z});
 }
 function soldier(plan,post,index){
  const armed=plan.kind==='impulsion',home={x:post.x,y:post.y,z:post.z,yaw:post.yaw},route=plan.route||[];
  const e={id:900000+seed*16+index,guardId:post.id,form:'trooper',recruit:true,radius:.29,hitRadius:.42,aimHeight:1.32,ranged:armed,elite:false,speed:2.35};
  let y,yaw,vx,vz,phase,notice,goal,pausedAt,onTarget,burst,gapAt,nextBurst,mag,reloading,crouch,feet,trail,active,shots,stagger,closed;
  function reset(){
   dismiss(e);Object.assign(e,{x:home.x,z:home.z,elevation:home.y,yaw:home.yaw+Math.PI,hp:profile.hp,maxHp:profile.hp,awareness:'patrol',lastSeenAt:-999,lastHeardAt:-999,lastKnownX:home.x,lastKnownZ:home.z,lastKnownHeight:home.y,
    alertedUntil:0,suppressedUntil:0,stunnedUntil:0,lastShotAt:-99,coverFire:undefined,grenades:armed?profile.grenades:0,grenadeThrow:null,evadePoint:null,nextFallback:0,noFlankUntil:0,dodgeAt:0,aimedSince:null,coverCrouch:0,tactics:null,lastKnownEyeY:home.y+1.55});
   y=home.y;yaw=home.yaw;vx=vz=0;phase='poste';notice=0;goal=0;pausedAt=(game?.time||0)+(plan.initialDelay??2.3);onTarget=0;burst=0;gapAt=nextBurst=0;mag=MAGAZINE;reloading=0;crouch=0;feet=0;trail=[{x:home.x,y:home.y,z:home.z}];active=false;shots=0;stagger=0;closed=0;
  }
  reset();
  const at=()=>({x:e.x,y,z:e.z});
  // Un pas : sol réel sous le pied, puis volume du corps ; sinon on glisse le long de l'obstacle.
  function place(x,z,player){
   const ny=floorNear(game,x,z,y,STEP);
   if(Math.abs(ny-y)>STEP)return null;
   if(!open({x,y:ny,z}))return null;
   if(player&&Math.abs((player.elevation||0)-ny)<1.2&&Math.hypot(player.x-x,player.z-z)<.62&&Math.hypot(player.x-x,player.z-z)<Math.hypot(player.x-e.x,player.z-e.z))return null;
   for(const m of crew)if(m!==e&&m.hp>0&&Math.abs(m.elevation-ny)<1&&Math.hypot(m.x-x,m.z-z)<.66&&Math.hypot(m.x-x,m.z-z)<Math.hypot(m.x-e.x,m.z-e.z))return null;
   return {x,y:ny,z};
  }
  // Same floor and authored doorway checks as the guard's actual step movement.
  e.worldCanWalk=(x,z)=>!!place(x,z,null);
  function move(point,stop,speed,dt,player){
   const dx=point.x-e.x,dz=point.z-e.z,d=Math.hypot(dx,dz),go=d>stop&&speed>0?Math.min(speed,(d-stop*.5)*5+.3):0;
   const tx=go?dx/d*go:0,tz=go?dz/d*go:0,k=1-Math.exp(-dt*(go?7:11));vx+=(tx-vx)*k;vz+=(tz-vz)*k;
   const sx=vx*dt,sz=vz*dt,l=Math.hypot(sx,sz);if(l<2e-4){vx=vz=0;return d<=stop;}
   const n=place(e.x+sx,e.z+sz,player)||(Math.abs(sx)>Math.abs(sz)?place(e.x+Math.sign(sx)*l,e.z,player)||place(e.x,e.z+Math.sign(sz||1)*l*.8,player):place(e.x,e.z+Math.sign(sz)*l,player)||place(e.x+Math.sign(sx||1)*l*.8,e.z,player));
   if(!n){vx*=.3;vz*=.3;closed+=dt;return d<=stop;}
   closed=0;feet+=Math.hypot(n.x-e.x,n.z-e.z);e.x=n.x;e.z=n.z;y=n.y;e.elevation=y;if(e.awareness!=='patrol')crumb();return dist(e,point)<=stop;
  }
  // Fil d'Ariane : chaque tronçon a été parcouru, le retour au poste passe donc toujours. Les boucles sont coupées.
  function crumb(){
   const last=trail[trail.length-1];if(dist(last,e)<.8&&Math.abs(last.y-y)<.5)return;
   for(let i=0;i<trail.length-2;i++)if(dist(trail[i],e)<.75&&Math.abs(trail[i].y-y)<.35){trail.length=i+1;return;}
   if(trail.length<600)trail.push({x:e.x,y,z:e.z});
  }
  function turn(want,dt,rate=5.2){yaw=wrap(yaw+clamp(wrap(want-yaw),-dt*rate,dt*rate));}
  const toward=p=>Math.atan2(p.x-e.x,p.z-e.z);
  function step(delta,env){
   const dt=clamp(delta,0,.12),t=game.time,was=feet,p=env.player;
   if(env.active===false||env.immobile){rest();return snapshot();}
   if(!active){active=true;pausedAt=Math.max(pausedAt,t+.8);}
   enlist(e);
   const seen=!!env.visible,d=p?dist(e,p):99,calm=e.awareness==='patrol';
   notice=clamp(notice+(seen?dt*(d<5?3:d<11?1.6:1)*(p.crouched&&d>8?.65:1):-dt*.45),0,profile.notice);
   let discovery=false;
   if(seen&&notice>=(calm?profile.notice:profile.notice*.25)){
    discovery=calm;e.awareness='engaged';e.lastSeenAt=t;e.lastKnownX=p.x;e.lastKnownZ=p.z;e.lastKnownHeight=p.elevation||0;e.lastKnownEyeY=(p.elevation||0)+(p.crouched?.95:1.55);e.alertedUntil=t+profile.memory;
   }else if(t<e.alertedUntil)e.awareness='search';
   else e.awareness='patrol';
   const sighted=e.awareness==='engaged',locked=!!env.controlsLocked,stunned=e.stunnedUntil>t;
   let pulse=false,aimAt=null,aiming=false,want=null,low=0;
   if(e.awareness==='patrol'){
    e.tactics=null;onTarget=0;burst=0;
    if(trail.length>1){ // retour au poste par le chemin de l'aller
     phase='retour au poste';const c=trail[trail.length-2];
     if(move(c,.28,1.55,dt,p)||closed>1.6){trail.pop();closed=0;}
     want=Math.hypot(vx,vz)>.2?Math.atan2(vx,vz):toward(c);
     if(trail.length<=1)pausedAt=t+1.2;
    }else if(notice>.12){phase='attention';move(e,.1,0,dt,p);want=p?toward(p):home.yaw;}
    else if(t>=pausedAt&&route.length>1&&!stunned){
     phase='ronde';const r=route[goal%route.length];
     if(move(r,.12,profile.walk,dt,p)||closed>1.2){goal=(goal+1)%route.length;pausedAt=t+(plan.wait??1.5);closed=0;phase='poste';}
     want=Math.hypot(vx,vz)>.15?Math.atan2(vx,vz):null;
    }else{phase='poste';move(e,.1,0,dt,p);}
   }else{
    const hazards=game.chargeHazards?.()||[];
    const under=e.suppressedUntil>t,known={x:e.lastKnownX,z:e.lastKnownZ};
    e.worldBounds=game.player?.worldBounds??game.traversal?.bounds??{minX:home.x-64,maxX:home.x+64,minZ:home.z-64,maxZ:home.z+64};
    const ctx={time:t,seen:sighted,threat:{...known,y:e.lastKnownEyeY??e.lastKnownHeight+1.55,floor:e.lastKnownHeight},
      hazards,obstacles:game.obstacles||[],segmentBox,allies:[...others(),...crew],...game.squadMind?.context(e)};
    const o=!locked&&!stunned?(hazards.length?grenadeAvoidance(e,ctx):null)||
      (npcCoverEligible(e)&&e.hp>=e.maxHp*.36?mobileCoverOrder(e,ctx):null)||game.squadMind?.order(game,e,{seen:sighted})||null:null;
    if(stunned||locked)move(e,.1,0,dt,p);
    else if(o)move(o.point,o.stopDistance??.25,clamp(2.35*(o.speedScale??1),0,profile.run),dt,p);
    else if(sighted&&d<3.6){const a=toward(p);move({x:e.x-Math.sin(a)*2,z:e.z-Math.cos(a)*2},.2,1.7,dt,p);} // trop près : il recule sans tourner le dos
    else move(e,.1,0,dt,p);
    const speed=Math.hypot(vx,vz);
    low=o?(o.crouchAmount??+!!o.crouched):+(under||!armed&&sighted);
    if(reloading>t)low=1;
    const cover=o?.suppress&&!sighted?o.suppress:null;
    want=o?.yaw!==undefined&&!sighted?o.yaw-Math.PI:sighted?toward(p):speed>1.1?Math.atan2(vx,vz):toward(known);
    phase=o&&['cover','withdraw','relocate','return'].includes(o.state)?(o.state==='cover'&&speed<.5?'couvert':'repli'):sighted||cover?'alerte':o&&['search-sweep','search-listen'].includes(o.state)?'recherche':'veille active';
    const canFire=armed&&!locked&&!stunned&&t>=stagger&&reloading<=t&&(sighted||cover)&&(!o||o.canFire)&&!env.hold;
    aiming=armed&&(sighted||!!cover)&&reloading<=t&&!(o&&!o.canFire&&speed>1.4);
    aimAt=cover||(p&&sighted?lead(p):null);
    const facing=Math.abs(wrap(want-yaw))<.24;
    onTarget=canFire&&facing?Math.min(2,onTarget+dt):Math.max(0,onTarget-dt*(sighted?.4:2));
    if(burst>0&&(!canFire||!facing)){burst=0;nextBurst=t+.5;}
    if(canFire&&facing&&aimAt){
     if(!burst&&t>=nextBurst&&onTarget>=profile.aim*(cover?.4:1)&&mayBurst(e.id,t)){burst=profile.burst;gapAt=t;}
     if(burst>0&&t>=gapAt)pulse=true;
    }
   }
   crouch+=(low-crouch)*(1-Math.exp(-dt*11));e.coverCrouch=crouch;
   if(want!==null&&!stunned)turn(want,dt,e.awareness==='patrol'?2.6:5.2);
   e.yaw=yaw+Math.PI;e.motionX=vx;e.motionZ=vz;
   return {...snapshot(),pulse,discovery,aimAt,aiming,spread:profile.spread*(1.5-.45*Math.min(1.2,onTarget))*(aimAt&&!sighted?1.4:1),damage:profile.damage,moving:feet-was>1e-5};
  }
  // Tir en avance partielle sur un joueur qui court : un soldat n'est pas une tourelle.
  function lead(p){
   const v=game.playerVelocity||{x:0,z:0},f=Math.min(.55,dist(e,p)/SHOT_SPEED*.62);
   return {x:p.x+(v.x||0)*f,y:(p.elevation||0)+(p.crouched?.92:1.22),z:p.z+(v.z||0)*f};
  }
  // Retour du tir réel : le canon pouvait être masqué ou un équipier devant.
  function fired(ok){
   const t=game.time;if(!ok){burst=0;nextBurst=t+.35;return;}
   e.lastShotAt=t;if(e.tactics)e.tactics.shots=(e.tactics.shots||0)+1;shots++;mag--;burst--;gapAt=t+GAP;
   if(mag<=0){mag=MAGAZINE;burst=0;reloading=t+RELOAD;}
   if(burst<=0)nextBurst=t+profile.rest*(.8+game.random()*.45);
  }
  const clearLane=(from,to)=>clearSquadFiringLane(e,from,to,[...others(),...crew]);
  // Impact : tête = neutralisé ; corps et jambes = blessé, il encaisse, crie et décroche. Renvoie true s'il tient debout.
  function wound(zone,bullet,from=null){
   const t=game.time,k=zone==='haut'?3.4:zone==='jambes'?.6:1;
   e.hp-=(bullet?.damage??24)*k*(bullet?.grenade?4:1);
   e.hitAt=t;e.hitZone=zone;e.suppressedUntil=Math.max(e.suppressedUntil,t+1.6);stagger=t+.45;e.alertedUntil=Math.max(e.alertedUntil,t+profile.memory);
   if(from){e.lastKnownX=from.x;e.lastKnownZ=from.z;e.lastKnownHeight=from.elevation||0;e.lastHeardAt=t;}
   if(e.awareness==='patrol'){e.awareness='search';notice=profile.notice;}
   burst=0;nextBurst=Math.max(nextBurst,t+.7);
   return e.hp>0;
  }
  // Coup de poing ou de pied : il recule d'autant, sans traverser un mur, un vide ou un équipier.
  function shove(dx,dz){const n=place(e.x+dx,e.z+dz,null);if(!n)return false;e.x=n.x;e.z=n.z;y=n.y;e.elevation=y;vx=vz=0;if(e.awareness!=='patrol')crumb();return true;}
  function fall(){e.hp=0;e.tactics=null;active=false;dismiss(e);}
  function rest(){if(active||game?.squadRecruits?.includes(e)){active=false;e.tactics=null;dismiss(e);burst=0;onTarget=0;vx=vz=0;}}
  function snapshot(){return {x:e.x,y,z:e.z,yaw,phase,feet,pulses:shots,charge:clamp(onTarget/profile.aim,0,1),crouch,hp:e.hp,reloading:reloading>(game?.time||0),awareness:e.awareness,away:trail.length-1};}
  const s={reset,step,snapshot,fired,wound,shove,fall,rest,clearLane,entity:e,alerted:()=>e.awareness!=='patrol'};
  crew.push(e);return s;
 }
 return {soldier,sight,crew,profile,bind(next){if(next===game)return;for(const e of crew)dismiss(e);bursts.clear();lastBurst=-99;game=next;},shoot:(from,to,o)=>soldierShot(game,from,to,o),clear(){for(const e of crew)dismiss(e);bursts.clear();},
  alert:()=>crew.some(e=>e.hp>0&&e.awareness!=='patrol'&&game.squadRecruits?.includes(e))};
}
