// Fictional campaign AI. It knows only the avatar visibility supplied by the
// current map and can move only through authored, floor-checked anchors.
export const ORDRE_PROFILES=Object.freeze({
 introduction:Object.freeze({notice:1.55,aim:1.40,rest:2.5,memory:2.1,speed:.64}),
 janus:Object.freeze({notice:1.15,aim:1.05,rest:2.10,memory:2.7,speed:.82}),
 siege:Object.freeze({notice:1.0,aim:.94,rest:1.80,memory:3.1,speed:.90})
});
const freeze=Object.freeze;
const norms=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

export function makeDefender(plan,profile=ORDRE_PROFILES.janus){
 const home={...plan.post};
 let x,z,yaw,phase,goal,clock,nextSeen,prep,nextPulse,feet,lastContact,pausedAt,seq,pulses,guarding,shelter,returnTo,searchAt,settleAt,returnEnd,route,cursor,inbound,known,worldClock;
 const reset=()=>{
  ({x,z,yaw}=home);clock=0;phase='poste';goal=0;nextSeen=0;prep=0;nextPulse=0;
  feet=0;lastContact=-Infinity;pausedAt=plan.initialDelay??2.3;seq=0;pulses=0;guarding=true;shelter=null;returnTo=null;searchAt=0;settleAt=0;returnEnd=0;route=[];cursor=0;inbound=0;known=null;worldClock=null;
 };
 reset();
 function chase(anchor,dt,env,speed=profile.speed,coverRoute=false){
  const at={x,z},d=norms(at,anchor);if(d<.028)return true;
  const dx=(anchor.x-x)/d,dz=(anchor.z-z)/d;
  const amount=Math.min(speed*dt,d);
  const ahead={x:x+dx*amount,z:z+dz*amount,y:home.y};
  if(!env.walkable?.(ahead,at,home,coverRoute))return false;
  x=ahead.x;z=ahead.z;feet+=amount;
  yaw+=clamp(wrap(Math.atan2(dx,dz)-yaw),-dt*3.1,dt*3.1);
  return d<.04;
 }
 function face(player,dt){
  if(player)yaw+=clamp(wrap(Math.atan2(player.x-x,player.z-z)-yaw),-dt*2,dt*2);
 }
 function step(delta,env){
  const dt=clamp(delta,0,.12);
  const external=env.pursuit&&Number.isFinite(env.worldTime)?env.worldTime:null;
  clock+=external!==null&&worldClock!==null?Math.max(dt,external-worldClock):dt;
  worldClock=external;
  const prevFeet=feet;
  const active=env.active!==false&&!env.immobile,locked=!!env.controlsLocked;
  const visible=!!env.visible&&!env.immobile;
  const wasGuarding=guarding;
  if(!active){
   phase='poste';guarding=false;known=null;nextSeen=0;prep=0;lastContact=-Infinity;shelter=null;returnTo=null;
   return snapshot();
  }
  if(!wasGuarding){pausedAt=clock+.8;guarding=true;}
  if(visible){nextSeen=Math.min(profile.notice+.2,nextSeen+dt);lastContact=clock;if(env.pursuit)known={x:env.player.x,z:env.player.z};}
  else nextSeen=Math.max(0,nextSeen-dt*1.6);
  const alerted=nextSeen>=profile.notice||(['alerte','veille active','repli','couvert','sortie de couvert','recherche'].includes(phase)&&clock-lastContact<=profile.memory);
  let discovery=false,pulse=false;
  if(shelter&&visible&&env.shelterValid&&!env.shelterValid(shelter)){
   shelter=null;phase='sortie de couvert';returnEnd=clock+2.3;prep=0;
  }
  if(!shelter&&!returnTo&&!locked&&alerted&&visible&&env.takingCover&&clock>=searchAt){
   searchAt=clock+.68;
   const candidate=env.findShelter?.();
   if(candidate){shelter=candidate;returnTo={x,z};route=candidate.route??[candidate];cursor=0;inbound=-1;settleAt=0;returnEnd=clock+5.5;}
  }
  if(shelter){
   prep=0;
   const atPoint=chase(route[Math.min(cursor,route.length-1)],dt,env,profile.speed*1.50,true);
   if(atPoint&&cursor<route.length-1)cursor++;
   const close=atPoint&&Math.hypot(x-shelter.x,z-shelter.z)<.105;
   if(close){
    face(shelter.threat,dt);
    if(!settleAt)settleAt=clock+1.35;
    phase='couvert';
    if(clock>=settleAt){shelter=null;returnEnd=clock+5.5;searchAt=clock+2.5;}
   }else if(clock>=returnEnd){shelter=null;returnEnd=clock+2.2;searchAt=clock+1.2;}
   else phase='repli';
   return {...snapshot(),pulse:false,discovery:false,moving:feet-prevFeet>1e-5};
  }
  if(returnTo){
   prep=0;phase='sortie de couvert';
   if(inbound<0)inbound=Math.max(0,cursor);
   const waypoint=inbound>0?route[inbound-1]:returnTo;
   const reached=chase(waypoint,dt,env,profile.speed*1.12,true);
   const atOrigin=reached&&inbound===0;
   if(reached&&inbound>0)inbound--;
   if(atOrigin||clock>=returnEnd){
    returnTo=null;nextPulse=Math.max(nextPulse,clock+.40);searchAt=clock+1.0;phase='recherche';
   }
   return {...snapshot(),pulse:false,discovery:false,moving:feet-prevFeet>1e-5};
  }
  if(alerted){
   discovery=!['alerte','veille active','repli','recherche'].includes(phase);
   if(discovery){prep=0;seq=0;}
   if(visible){
    if(!locked&&env.pursuit&&norms({x,z},env.player)>5.5){
     const next=env.pursuit({x,z,elevation:home.y,radius:.29},known);
     if(next!==false)chase(next||known,dt,env,profile.speed*1.65,'pursuit');
    }
    face(env.player,dt);
     phase=locked?'veille active':'alerte';
     // Grace during auto-climb/entry: no stored charge or first-frame shot.
     prep=locked?0:Math.min(profile.aim,prep+dt);
     if(!locked&&prep>=profile.aim&&clock>=nextPulse&&env.clearToPulse===true&&env.allowPulse?.(home.id,clock)!==false){
      pulse=true;nextPulse=clock+profile.rest+(seq++%3)*.17;prep=0;pulses++;
     }
   }else{
    phase='recherche';prep=0;
    if(!locked&&known&&env.pursuit&&norms({x,z},known)>.75){
     const next=env.pursuit({x,z,elevation:home.y,radius:.29},known);
     if(next!==false)chase(next||known,dt,env,profile.speed*1.45,'pursuit');
    }else if(known&&env.pursuit){
     const a=clock*1.3;face({x:known.x+Math.sin(a),z:known.z+Math.cos(a)},dt);
    }
   }
  }else if(env.pursuit&&known&&norms({x,z},home)>.55){
   phase='retour au poste';prep=0;
   const next=env.pursuit({x,z,elevation:home.y,radius:.29},home);
   if(next!==false)chase(next||home,dt,env,profile.speed*1.32,'pursuit');
  }else if(clock>=pausedAt&&plan.route.length>1){
   if(env.pursuit)known=null;
   phase='ronde';
   if(chase(plan.route[goal],dt,env)){
    goal=(goal+1)%plan.route.length;pausedAt=clock+(plan.wait??1.5);phase='poste';
   }
  }else{phase=nextSeen>0?'attention':'poste';prep=0;}
  return {...snapshot(),pulse,discovery,moving:feet-prevFeet>1e-5};
 }
 function snapshot(){return {x,y:home.y,z,yaw,phase,feet,pulses,charge:prep/profile.aim};}
 return freeze({reset,step,snapshot});
}
