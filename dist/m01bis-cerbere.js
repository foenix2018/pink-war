import {segmentSphere} from './game-logic.js';
import {canOccupy,archiveGround} from './m01bis-world.js?v=campagne-1';

import {CERBERE_HP,CERBERE_SPAWN,CERBERE_SCALE,inCerbereArena} from './m01bis-cerbere-config.js';
const R=1.04, open=Array(10).fill(true);
const cap=(v,a,b)=>Math.max(a,Math.min(v,b));
const inside=(x,z)=>z>=-40.35+R&&z<=-19.32-R&&canOccupy(x,z,R,...open);
const boxes=[
 ['chassis',0,1.56,0,.91,1],['chassis',0,1.56,-.88,.75,1],
 ['optique',0,1.31,1.49,.57,1.45],
 ['pattes',-1.03,.59,.78,.62,.80],['pattes',1.03,.59,.78,.62,.80],
 ['pattes',-1.10,.58,-1.34,.66,.80],['pattes',1.10,.58,-1.34,.66,.80]
];
function travel(e,x,z){
 // No sweeping through a planter or a wall when frame rates drop.
 const steps=Math.max(1,Math.ceil(Math.hypot(x,z)/.13));
 for(let n=0;n<steps;n++){
  const nx=e.x+x/steps,nz=e.z+z/steps;
  if(inside(nx,e.z))e.x=nx;
  if(inside(e.x,nz))e.z=nz;
 }
}
const turn=(e,dx,dz,dt,rate)=>{
 if(Math.abs(dx)+Math.abs(dz)<.001)return;
 const target=Math.atan2(-dx,-dz),delta=target-e.yaw;
 e.yaw+=cap(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*rate,dt*rate);
};
const point=(x,z,y)=>({x,z,y:archiveGround(z)+y});
const clear=(g,e,p,y=.93)=>!g.blocked(point(e.x,e.z,y),point(p.x,p.z,y));
function steer(g,e,p,t){
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;
 if(clear(g,e,p)&&inside(e.x+dx/d*.95,e.z+dz/d*.95))return [dx/d,dz/d];
 // The planted service aisles run longitudinally. Recenter to one of the
 // open lanes, then flank a target that is tucked behind a planter.
 const lanes=[118.9,120.5,117.4,122.4];
 if(!e.lane||t>e.laneUntil){
  const offset=e.flank++%lanes.length;
  e.lane=lanes[offset];e.laneUntil=t+.68;
 }
 const lx=e.lane-e.x;
 if(Math.abs(lx)>.40)return [Math.sign(lx),.12*Math.sign(dz)];
 return [cap(lx,-.4,.4),Math.sign(dz)||1];
}
function mode(e,state,time,duration){e.bossMotion=state;e.motionSince=time;e.motionEnd=time+duration;}
function cue(g,e,type){g.event(type,{x:e.x,y:e.elevation+.85,z:e.z,form:e.form,id:e.id});}

export function attachM01Cerbere(e,g){
 Object.assign(e,{...CERBERE_SPAWN,boss:'CERBÈRE-Ω',cerbere01:true,hp:CERBERE_HP,maxHp:CERBERE_HP,
  shield:0,shieldCapacity:0,aimHeight:1.55,hitRadius:1.25,radius:R,tier:1,elite:true,ranged:false,
  elevation:archiveGround(CERBERE_SPAWN.z),yaw:0,awareness:'engaged',flank:0,strikes:0});
 mode(e,'pursuit',g.time,.65);
 e.traceCustomHit=(from,to)=>{
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
  let nearest=null;
  for(const [zone,x,y,z,r,multiplier] of boxes){
   const t=segmentSphere(from,to,{x:e.x-c*x-s*z,y:e.elevation+y,z:e.z+s*x-c*z},r);
   if(t!==null&&(!nearest||t<nearest.t))nearest={zone,t,multiplier};
  }
  return nearest;
 };
 e.stepCustom=(game,dt)=>{
  const p=game.player,t=game.time,oldX=e.x,oldZ=e.z;
  const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||.001,fast=e.hp<=1000;
  if(e.bossMotion==='pursuit'){
   if(t>=e.motionEnd&&d<=12.5&&clear(game,e,p)&&inCerbereArena(p)){
    e.leap=d<6.4&&d>2.65&&++e.strikes%2===0;
    mode(e,'tell',t,e.leap?(fast?.45:.54):(fast?.49:.62));
    e.hitThisStrike=false;cue(game,e,'enemy-melee-windup');
   }else if(d>2.45||!clear(game,e,p)){
    const [x,z]=steer(game,e,p,t),speed=fast?6.0:5.25;
    travel(e,x*speed*dt,z*speed*dt);turn(e,x,z,dt,9.0);
   }else turn(e,dx,dz,dt,9.0);
  }else if(e.bossMotion==='tell'){
   turn(e,dx,dz,dt,13);
   if(t>=e.motionEnd){e.strikeX=dx/d;e.strikeZ=dz/d;mode(e,e.leap?'leap':'rush',t,e.leap?.79:.69);cue(game,e,'enemy-melee');}
  }else if(e.bossMotion==='rush'||e.bossMotion==='leap'){
   const leaping=e.bossMotion==='leap',u=(t-e.motionSince)/(e.motionEnd-e.motionSince);
   const speed=leaping?(fast?12.4:10.8):(fast?14.0:12.0);
   if(!leaping||u>.19&&u<.79)travel(e,e.strikeX*speed*dt,e.strikeZ*speed*dt);
   const inReach=Math.hypot(p.x-e.x,p.z-e.z)<(leaping?2.45:2.55);
   if(!e.hitThisStrike&&inReach&&(!leaping||u>.54)&&inCerbereArena(p)&&Math.abs((p.elevation||0)-e.elevation)<1.15&&clear(game,e,p)){
    e.hitThisStrike=true;game.damage(leaping?(fast?27:23):(fast?23:19),e);
   }
   if(t>=e.motionEnd||!leaping&&Math.hypot(e.x-oldX,e.z-oldZ)<dt*.3){mode(e,'recover',t,fast?.65:.91);}
  }else if(t>=e.motionEnd)mode(e,'pursuit',t,fast?.44:.68);
  e.elevation=archiveGround(e.z);e.awareness='engaged';
  e.motionX=(e.x-oldX)/Math.max(dt,.001);e.motionZ=(e.z-oldZ)/Math.max(dt,.001);
 };
 return e;
}

export function bindM01CerbereModel(T,asset){
 const root=new T.Group(),body=asset.scene;
 root.name='CERBÈRE-Ω · V16';root.add(body);body.scale.setScalar(CERBERE_SCALE);body.rotation.y=Math.PI;
 const mixer=new T.AnimationMixer(body);
 const clips=new Map(asset.animations.map(clip=>[clip.name,clip]));
 let prev=null,age=0,last=null;const actions=new Map(asset.animations.map(c=>[c.name,mixer.clipAction(c)]));
 const optics=[];body.traverse(o=>{if(o.isMesh&&o.material?.emissiveIntensity>0)optics.push([o.material,o.material.emissiveIntensity]);});
 const choose=(name,speed)=>{
  if(prev!==name){
   const next=actions.get(name);if(!next)return;
   const old=last;last=next;prev=name;
   next.reset();next.enabled=true;next.setEffectiveWeight(1);
   const once=['Depart','Saut','Freinage'].includes(name);
   next.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;
   next.play();if(old&&old!==next)old.crossFadeTo(next,.12,false);else next.fadeIn(.08);
  }
  last?.setEffectiveTimeScale(speed);
 };
 choose('Repos',1);
 return {root,update(e,dt){
  root.position.set(e.x,e.elevation,e.z);root.rotation.y=e.yaw;
  const v=Math.hypot(e.motionX||0,e.motionZ||0),state=e.bossMotion;
  const gait=state==='leap'?'Saut':state==='tell'?'Depart':state==='recover'?'Freinage':v>4.5?'Course':v>2.1?'Trot':v>.12?'Marche':'Repos';
  const distances={Marche:1.48,Trot:1.91,Course:2.76};
  const rate=distances[gait]?cap(v*clips.get(gait).duration/(CERBERE_SCALE*distances[gait]),.84,2.4):
   state==='leap'?clips.get('Saut').duration/.79:state==='tell'?clips.get('Depart').duration/(e.motionEnd-e.motionSince):state==='recover'?1.25:1;
  choose(gait,rate);mixer.update(dt);
  age+=dt;
  for(const [m,base] of optics)m.emissiveIntensity=base*(state==='tell'?1.25+.23*Math.sin(age*21):1);
 }};
}
