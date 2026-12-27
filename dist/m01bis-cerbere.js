import {authoredEye,tickOptic,optic} from './enemy-optical-vfx.js';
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
// Rig-local anchors measured on the decoded/skinned V16 asset after its original .64 scale.
// The small greenhouse boss keeps its authored legacy hit volumes and movement verbatim.
const largeBoxes=[
 ['optique',.13,1.20,2.23,.38,1.45,'COFFRE'],
 ['chassis',0,2.03,.30,1.08,1,'COFFRE'],['chassis',0,2.13,-.94,.97,1,'BASSIN'],
 ['chassis',.1,1.24,1.58,.52,1,'COFFRE']
];
for(const [side,q] of [['G',-1],['D',1]])for(const [limb,z] of [['Avant',.71],['Arrière',-.79]]){
 const fore=limb==='Avant',name=limb+'_'+side;
 largeBoxes.push(['pattes',q*.94,1.56,z,.52,.8,name+'Cuisse'],
 ['pattes',q*1.28,.97,fore?1.06:-1.1,.42,.8,name+'Tibia'],
 ['pattes',q*1.48,.29,fore?1.84:-1.81,.44,.8,name+'Pied']);
}
function travel(e,x,z,inside){
 // No sweeping through a planter or a wall when frame rates drop.
 const steps=Math.max(1,Math.ceil(Math.hypot(x,z)/.13));
 for(let n=0;n<steps;n++){
  const nx=e.x+x/steps,nz=e.z+z/steps;
  if(inside(nx,e.z,e.yaw))e.x=nx;
  if(inside(e.x,nz,e.yaw))e.z=nz;
 }
}
const turn=(e,dx,dz,dt,rate,guard)=>{
 if(Math.abs(dx)+Math.abs(dz)<.001)return;
 const target=Math.atan2(-dx,-dz),delta=target-e.yaw;
 const da=cap(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*rate,dt*rate);
 if(!guard){e.yaw+=da;return}
 const n=Math.max(1,Math.ceil(Math.abs(da)/.05));
 for(let k=0;k<n;k++){const a=e.yaw+da/n;if(!guard(e.x,e.z,a))break;e.yaw=a;}
};
function steer(g,e,p,t,{inside,clear,lanes}){
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;
 if(clear(g,e,p)&&inside(e.x+dx/d*.95,e.z+dz/d*.95,e.yaw))return [dx/d,dz/d];
 // The planted service aisles run longitudinally. Recenter to one of the
 // open lanes, then flank a target that is tucked behind a planter.

 if(!e.lane||t>e.laneUntil){
  const offset=e.flank++%lanes.length;
  e.lane=lanes[offset];e.laneUntil=t+.68;
 }
 const lx=e.lane-e.x;
 if(Math.abs(lx)>.40)return [Math.sign(lx),.12*Math.sign(dz)];
 return [cap(lx,-.4,.4),Math.sign(dz)||1];
}
function mode(e,state,time,duration){e.bossMotion=state;e.motionSince=time;e.motionEnd=time+duration;}
function cue(g,e,type){g.event(type,{x:e.x,y:e.elevation+.85,z:e.z,form:e.form,id:e.id,
 cerbereAttack:e.leap?'leap':'rush',duration:e.motionEnd-e.motionSince});}
const smooth=(a,b,t)=>{const u=cap((t-a)/(b-a),0,1);return u*u*(3-2*u);};
// The two tells read differently even with sound off and no HUD text.
// A rush sinks the shoulders forward; a leap rocks back onto the haunches.
export function cerbereTellPose(leap,progress){
 const load=smooth(0,.40,progress);
 return leap
  ?{fore:.17*load,rear:-.36*load,foreZ:-.12*load,rearZ:-.17*load,pitch:-.15*load,light:1+.68*smooth(.17,.95,progress)}
  :{fore:-.32*load,rear:-.09*load,foreZ:.16*load,rearZ:.02*load,pitch:.16*load,light:1+.57*smooth(.12,.86,progress)};
}

const greenhouseArena={spawn:{...CERBERE_SPAWN,yaw:0},inside,contains:inCerbereArena,ground:(_,z)=>archiveGround(z),lanes:[118.9,120.5,117.4,122.4]};

export function attachM01Cerbere(e,g,arena=greenhouseArena){
 const {spawn,inside,contains,ground,lanes}=arena;
 const scale=arena.scale??1,big=scale>1,bodyOffset=big?1.79*scale:0;
 const turnGuard=big?inside:null,modelBoxes=big?largeBoxes:boxes;
 const point=(x,z,y)=>({x,z,y:ground(x,z)+y});
 const clear=(game,a,b,y=.93)=>!game.blocked(point(a.x,a.z,y),point(b.x,b.z,y));
 Object.assign(e,{...spawn,boss:'CERBÈRE-Ω',cerbere01:true,hp:CERBERE_HP,maxHp:CERBERE_HP,
  shield:0,shieldCapacity:0,cerbereScale:scale,aimHeight:(big?2.03:1.55)*scale,hitRadius:1.25*scale,radius:R*scale,tier:1,elite:true,ranged:false,
  elevation:ground(spawn.x,spawn.z),yaw:spawn.yaw??0,awareness:'engaged',flank:0,strikes:0});
 mode(e,'pursuit',g.time,.65);
 e.traceCustomHit=(from,to)=>{
  const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
  let nearest=null;
  for(const [zone,x,y,z,r,multiplier] of (e.cerberePoseBoxes??modelBoxes)){
   const t=segmentSphere(from,to,{x:e.x-scale*(c*x+s*z),y:e.elevation+scale*y,z:e.z+scale*(s*x-c*z)},r*scale);
   if(t!==null&&(!nearest||t<nearest.t))nearest={zone,t,multiplier};
  }
  return nearest;
 };
 let safeX=e.x,safeZ=e.z;
 e.stepCustom=(game,dt)=>{
  // Generic melee knockback may have moved the origin outside our swept hull.
  if(big&&(e.x!==safeX||e.z!==safeZ)){
   const dx=e.x-safeX,dz=e.z-safeZ;e.x=safeX;e.z=safeZ;travel(e,dx,dz,inside);
  }
  const p=game.player,t=game.time,oldX=e.x,oldZ=e.z;
  const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||.001,fast=e.hp<=1000;
  if(e.bossMotion==='pursuit'){
   if(t>=e.motionEnd&&d<=12.5+bodyOffset&&clear(game,e,p)&&contains(p)){
    e.leap=d<6.4+bodyOffset&&d>2.65+bodyOffset&&++e.strikes%2===0;
    mode(e,'tell',t,e.leap?(fast?.45:.54):(fast?.49:.62));
    if(big)e.strikeSide=(-Math.cos(e.yaw)*dx+Math.sin(e.yaw)*dz)<0?-1:1;
    e.hitThisStrike=false;cue(game,e,'enemy-melee-windup');
   }else if(d>2.45+bodyOffset||!clear(game,e,p)){
    let [x,z]=steer(game,e,p,t,{inside,clear,lanes});const speed=fast?6.0:5.25;
    if(big&&!inside(e.x+x*.9,e.z+z*.9,e.yaw)){
     // Step tangentially rather than grinding one forefoot against a cover block.
     if(!e.escapeDir||t>=e.escapeUntil){
      const theta=Math.atan2(dx,dz),sign=e.flank%2?-1:1;
      e.escapeDir=null;e.escapeUntil=t+.35;
      for(const off of [.5,-.5,.9,-.9,1.3,-1.3,1.65,-1.65,2.1,-2.1,Math.PI]){
       const nx=Math.sin(theta+off*sign),nz=Math.cos(theta+off*sign);
       if(inside(e.x+nx*1.6,e.z+nz*1.6,e.yaw)){e.escapeDir=[nx,nz];break}
      }
     }
     if(e.escapeDir)[x,z]=e.escapeDir;
    }
    travel(e,x*speed*dt,z*speed*dt,inside);turn(e,x,z,dt,big?1.15:9.0,turnGuard);
   }else turn(e,dx,dz,dt,big?1.15:9.0,turnGuard);
  }else if(e.bossMotion==='tell'){
   if(big){
    const a=-(e.strikeSide??1)*.65,c=Math.cos(a),s=Math.sin(a);
    turn(e,c*dx+s*dz,-s*dx+c*dz,dt,1.65,inside);
   }else turn(e,dx,dz,dt,13);
   if(t>=e.motionEnd){e.strikeX=dx/d;e.strikeZ=dz/d;mode(e,e.leap?'leap':'rush',t,e.leap?.79:.69);cue(game,e,'enemy-melee');}
  }else if(e.bossMotion==='rush'||e.bossMotion==='leap'){
   const leaping=e.bossMotion==='leap',u=(t-e.motionSince)/(e.motionEnd-e.motionSince);
   const speed=leaping?(fast?12.4:10.8):(fast?14.0:12.0);
   if(!leaping||u>.19&&u<.79)travel(e,e.strikeX*speed*dt,e.strikeZ*speed*dt,inside);
   let inReach=Math.hypot(p.x-e.x,p.z-e.z)<(leaping?2.45:2.55);
   if(big){
    // Contact only at an animated front paw (never a 360° damage disk).
    const s=Math.sin(e.yaw),c=Math.cos(e.yaw);
    inReach=[6,12].some(i=>{
     const a=(e.cerberePoseBoxes??modelBoxes)[i],lx=a[1],lz=a[3];
     const X=e.x-scale*(c*lx+s*lz),Z=e.z+scale*(s*lx-c*lz);
     return Math.abs(e.elevation+a[2]*scale-((p.elevation||0)+1))<a[4]*scale+1&&
      Math.hypot(p.x-X,p.z-Z)<a[4]*scale+.72&&!game.blocked(point(X,Z,.78),point(p.x,p.z,.78));
    });
   }
   if(!e.hitThisStrike&&inReach&&(!leaping||u>.54)&&contains(p)&&Math.abs((p.elevation||0)-e.elevation)<1.15&&clear(game,e,p)){
    e.hitThisStrike=true;game.damage(leaping?(fast?27:23):(fast?23:19),e);
   }
   if(t>=e.motionEnd||!leaping&&Math.hypot(e.x-oldX,e.z-oldZ)<dt*.3){mode(e,'recover',t,fast?.65:.91);}
  }else if(t>=e.motionEnd)mode(e,'pursuit',t,fast?.44:.68);
  e.tellProgress=e.bossMotion==='tell'?cap((t-e.motionSince)/(e.motionEnd-e.motionSince),0,1):0;
  safeX=e.x;safeZ=e.z;e.elevation=ground(e.x,e.z);e.awareness='engaged';
  e.motionX=(e.x-oldX)/Math.max(dt,.001);e.motionZ=(e.z-oldZ)/Math.max(dt,.001);
 };
 return e;
}

export function bindM01CerbereModel(T,asset,scale=1){
 const root=new T.Group(),body=asset.scene;
 root.name='CERBÈRE-Ω · V16';root.add(body);body.scale.setScalar(CERBERE_SCALE*scale);body.rotation.y=Math.PI;
 const mixer=new T.AnimationMixer(body);authoredEye(root,body,"cerbere");
 const clips=new Map(asset.animations.map(clip=>[clip.name,clip]));
 let prev=null,last=null;
 const chest=body.getObjectByName('COFFRE'),hip=body.getObjectByName('BASSIN');
 const legs=[];
 for(const side of ['G','D'])for(const [limb,key,weight] of [['Cuisse','fore',.80],['Tibia','fore',.38],['Cuisse','rear',.78],['Tibia','rear',.45],['Jarret','rear',.16]]){
  const joint=key==='fore'?'Avant':'Arrière';
  const bone=body.getObjectByName(joint+' '+side+'.'+limb)||(scale>1&&body.getObjectByName(joint+'_'+side+limb));
  if(bone)legs.push([bone,key,weight]);
 }
 // Track the actual last-frame overlay separately from the mixer. Removing it
 // first keeps the additive offsets stable even while animation tracks fade.
 const offsets=[[chest,'fore',1,1],[hip,'rear',1,.35],...legs].filter(([bone])=>bone);
 const axis=new T.Vector3(1,0,0),twist=new T.Quaternion();
 const neutral=cerbereTellPose(false,0),posed={...neutral};
 function overlay(sign){
  for(const [bone,key,scale,pitchWeight] of offsets){
   bone.position.y+=posed[key]*scale*sign;bone.position.z+=posed[key+'Z']*scale*sign;
   if(pitchWeight)bone.quaternion.premultiply(twist.setFromAxisAngle(axis,posed.pitch*pitchWeight*sign));
  }
 }
 const actions=new Map(asset.animations.map(c=>[c.name,mixer.clipAction(c)]));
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
 let anchors=null,rigBoxes=null,inverse=null;
 if(scale>1){
  mixer.update(0);root.updateMatrixWorld(true);inverse=new T.Matrix4();rigBoxes=largeBoxes.map(b=>b.slice());
  anchors=largeBoxes.map(b=>{
   const bone=body.getObjectByName(b[6])||body;
   const v=new T.Vector3(-b[1]*scale,b[2]*scale,-b[3]*scale);
   return [bone,bone.worldToLocal(v),new T.Vector3()];
  });
 }
 return {root,reset(){overlay(-1);Object.assign(posed,neutral);mixer.stopAllAction();prev=last=null;choose('Repos',1);},update(e,dt){
  root.position.set(e.x,e.elevation,e.z);root.rotation.y=e.yaw;
  const v=Math.hypot(e.motionX||0,e.motionZ||0)/scale,state=e.bossMotion;
  const gait=state==='leap'?'Saut':state==='tell'?'Repos':state==='recover'?'Freinage':v>4.5?'Course':v>2.1?'Trot':v>.12?'Marche':'Repos';
  const distances={Marche:1.48,Trot:1.91,Course:2.76};
  const rate=distances[gait]?cap(v*clips.get(gait).duration/(CERBERE_SCALE*distances[gait]),.84,2.4):
   state==='leap'?clips.get('Saut').duration/.79:state==='recover'?1.25:1;
  overlay(-1);choose(gait,rate);mixer.update(dt);
  const target=state==='tell'?cerbereTellPose(e.leap,e.tellProgress||0):neutral;
  const blend=1-Math.exp(-dt*(state==='tell'?25:35));
  for(const key in posed)posed[key]+=(target[key]-posed[key])*blend;
  overlay(1);
  if(anchors){
   root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();
   anchors.forEach(([bone,local,v],i)=>{
    v.copy(local).applyMatrix4(bone.matrixWorld).applyMatrix4(inverse);
    const b=rigBoxes[i];b[1]=-v.x/scale;b[2]=v.y/scale;b[3]=-v.z/scale;
   });
   e.cerberePoseBoxes=rigBoxes;
  }
  for(const [m,base] of optics)m.emissiveIntensity=base*posed.light;tickOptic(root,mixer.time,(e.hp??1)<=0);
 }};
}
