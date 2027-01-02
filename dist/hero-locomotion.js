import * as T from './vendor/three.webgpu.min.js';
import {TROT,strideFit} from './player-footfall-cadence.js?v=allure-1';
const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,up=new T.Vector3(0,1,0),wrap=n=>n-Math.floor(n);
let references,motionOnlyReferences;

// Imported poses are used to fit the boots, never to invent new steps.
export function heroGaitReference(data,samples){
 const hasProbes=samples.length>0,existing=hasProbes?references:motionOnlyReferences;
 if(existing)return existing;
 const root=new T.Group(),bones=data.bones.map(d=>{const b=new T.Bone();b.name=d.name;b.position.fromArray(d.p);b.quaternion.fromArray(d.q);return b;});
 bones.forEach((b,i)=>(data.bones[i].parent<0?root:bones[data.bones[i].parent]).add(b));root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones,data.bones.map(d=>new T.Matrix4().fromArray(d.inverse))),meshes=new Map();
 for(const {mesh} of samples)if(!meshes.has(mesh)){const m=new T.SkinnedMesh(mesh.geometry);root.add(m);m.bind(skeleton,new T.Matrix4());meshes.set(mesh,m);}
 const feet=['Left','Right'].map(s=>bones.find(b=>b.name==='mixamorig'+s+'Foot')),hips=['Left','Right'].map(s=>bones.find(b=>b.name==='mixamorig'+s+'UpLeg')),knees=['Left','Right'].map(s=>bones.find(b=>b.name==='mixamorig'+s+'Leg')),point=new T.Vector3(),result={};
 for(const c of data.clips){
  bones.forEach((b,i)=>{b.position.fromArray(data.bones[i].p);b.quaternion.fromArray(data.bones[i].q);});
  const clip=c.animation,tracks=clip.tracks.map(t=>{const [name,key]=t.name.split('.');return{bone:bones.find(b=>b.name===name),key,read:t.createInterpolant()};});
  const z=feet.map(()=>({min:Infinity,max:-Infinity,strike:0})),poses=[];let floor=Infinity;
  for(let frame=0;frame<=60;frame++){
   const time=frame/60*clip.duration;for(const t of tracks)t.bone[t.key].fromArray(t.read.evaluate(time));root.updateMatrixWorld(true);skeleton.update();
   for(let i=0;i<2;i++){point.setFromMatrixPosition(feet[i].matrixWorld);if(point.z<z[i].min){z[i].min=point.z;z[i].strike=frame/60;}z[i].max=Math.max(z[i].max,point.z);}
   poses.push(feet.map((f,i)=>({p:f.getWorldPosition(new T.Vector3()),q:f.getWorldQuaternion(new T.Quaternion()),hip:hips[i].getWorldPosition(new T.Vector3()),knee:knees[i].getWorldPosition(new T.Vector3())})));
   if(c.name==='run')for(const s of samples)floor=Math.min(floor,meshes.get(s.mesh).getVertexPosition(s.index,point).y);
  }
  result[c.name]={centres:z.map(v=>(v.min+v.max)/2),strike:c.mocap?.offset??z[0].strike,floor,poses};
 }
 for(const m of meshes.values())m.material.dispose();skeleton.dispose();
 if(hasProbes)references=result;else motionOnlyReferences=result;return result;
}
export const runGroundReference=(data,samples)=>heroGaitReference(data,samples).run.floor;

// Height-only adaptation preserves the recorded knee plane and bone roll.
function orient(bone,child,target){
 bone.updateWorldMatrix(true,true);const p=bone.getWorldPosition(new T.Vector3()),a=child.getWorldPosition(new T.Vector3()).sub(p),b=target.clone().sub(p);
 if(a.lengthSq()<1e-12||b.lengthSq()<1e-12)return;
 const q=new T.Quaternion().setFromUnitVectors(a.normalize(),b.normalize()).multiply(bone.getWorldQuaternion(new T.Quaternion()));
 bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));bone.updateWorldMatrix(false,true);
}
export function solveTwoBoneIK(upper,lower,foot,target,pole,fallback){
 const p=upper.getWorldPosition(new T.Vector3()),k=lower.getWorldPosition(new T.Vector3()),f=foot.getWorldPosition(new T.Vector3()),a=p.distanceTo(k),b=k.distanceTo(f),direction=target.clone().sub(p);
 const length=clamp(direction.length(),Math.abs(a-b)+.0001,a+b-.0005);direction.normalize();
 const normal=pole.clone().sub(p);normal.addScaledVector(direction,-normal.dot(direction));
 if(normal.lengthSq()<1e-9){normal.copy(fallback).sub(p);normal.addScaledVector(direction,-normal.dot(direction));}normal.normalize();
 const along=(a*a-b*b+length*length)/(2*length),bend=Math.sqrt(Math.max(0,a*a-along*along));
 orient(upper,lower,p.clone().addScaledVector(direction,along).addScaledVector(normal,bend));orient(lower,foot,p.clone().addScaledVector(direction,length));
}

// Hold the grounded ankles in world space after the stop blend. Never
// apply the idle constraint during travel, a turn, a jump or a scripted pose.
export function createStationaryFootLock({root,orientationRoot=root,hips,legs,knees,feet}){
 const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
 const last=v(),lastRotation=q(),origin=v(),originRotation=q();
 let initialized=false,age=0,mode=null,anchors=null;
 function reset(){initialized=false;age=0;mode=null;anchors=null;}
 function update(dt,active,key){
  if(!active){reset();return false;}
  root.updateMatrixWorld(true);
  const p=root.getWorldPosition(v()),rotation=orientationRoot.getWorldQuaternion(q()),scale=root.getWorldScale(v()).y;
  if(!initialized||mode!==key||p.distanceTo(last)>.003*scale||rotation.angleTo(lastRotation)>.008||
     (anchors&&(p.distanceTo(origin)>.035*scale||rotation.angleTo(originRotation)>.035))){
   reset();initialized=true;mode=key;origin.copy(p);originRotation.copy(rotation);
  }
  last.copy(p);lastRotation.copy(rotation);age+=Math.max(0,dt);
  // Let the ordinary crossfade bring both feet into the new resting stance.
  if(age<.30)return false;
  if(!anchors){
   origin.copy(p);originRotation.copy(rotation);
   anchors=feet.map(f=>({p:f.getWorldPosition(v()),q:f.getWorldQuaternion(q())}));
  }
  const poles=knees.map(k=>k.getWorldPosition(v()));
  let drop=0;
  for(let i=0;i<2;i++){
   const a=legs[i].getWorldPosition(v()),b=knees[i].getWorldPosition(v()),c=feet[i].getWorldPosition(v()),target=anchors[i].p;
   const reach=a.distanceTo(b)+b.distanceTo(c)-.001;
   const horizontal=(a.x-target.x)**2+(a.z-target.z)**2;
   drop=Math.max(drop,a.y-target.y-Math.sqrt(Math.max(0,reach*reach-horizontal)));
  }
  if(drop>0){
   const offset=Math.min(drop,.12*scale),hp=hips.getWorldPosition(v());hp.y-=offset;
   hips.position.copy(hips.parent.worldToLocal(hp));root.updateMatrixWorld(true);
   for(const pole of poles)pole.y-=offset;
  }
  for(let i=0;i<2;i++){
   const target=anchors[i],fallback=root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6));
   if(feet[i].getWorldPosition(v()).distanceToSquared(target.p)>1e-12)solveTwoBoneIK(legs[i],knees[i],feet[i],target.p,poles[i],fallback);
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(q()).invert().multiply(target.q));
   feet[i].updateWorldMatrix(false,true);
  }
  return true;
 }
 return {update,reset};
}

export function createHeroLocomotion(model){
 const {root,actor,hips,legs,knees,feet}=model,lastPosition=root.position.clone(),direction=new T.Vector3(0,0,-1),local=new T.Vector3(),delta=new T.Vector3();
 const definitions=Object.fromEntries(actor.data.clips.map(c=>[c.name,c]));
 const stationary=createStationaryFootLock({root,hips,legs,knees,feet});
 let soles=[],runFloors={},runAnkles={},runSupport=false,ground=null,groundVelocity=0,lastYaw=0,initialized=false,actualSpeed=0,speed=0,turn=0,clock=0,drop=0;
 const state={speed:0,forward:0,lateral:0,turn:0,legYaw:0,backward:false,planted:[false,false],supportWeight:[0,0],airborne:false,verticalSpeed:0,landing:0,teleport:false,travelDirection:direction};
 const gait=state.gait={phase:0,stride:1,frequency:0,distance:0,pelvisDrop:0,contacts:[null,null],source:'Adobe Mixamo'};
 let selection={idle:1},armedWalk=false,runFamily=false;
 let diagonalAmount=0,heading=0,headingReady=false,atRest=1,opening=1,sinkHeld=0;
 const directed=feet.map(()=>({delta:new T.Vector3(),pole:new T.Vector3(),turn:new T.Quaternion()}));
 const spacing=[0,0],identityQ=new T.Quaternion(),flatProbe=new T.Vector3();
 function resetDirected(){diagonalAmount=0;headingReady=false;for(const f of directed){f.delta.set(0,0,0);f.pole.set(0,0,0);f.turn.identity();}}
 const contactProbe=[-1,-1],contactGap=[Infinity,Infinity];
 // A rolling contact is owned by a particular sole probe (heel, midfoot
 // or forefoot). Keep its world anchor, not the ankle, so the recorded
 // ankle rotation and rollover remain visible.
 const rolling=feet.map(()=>({previous:null,probe:-1,anchor:new T.Vector3(),offset:new T.Vector3(),weight:0}));
 function releaseRolling(){for(const f of rolling){f.previous=null;f.probe=-1;f.offset.set(0,0,0);f.weight=0;}}
 const vector=new T.Vector3(),localPoint=new T.Vector3(),freshQ=new T.Quaternion();

 function setSoles(points){
  soles=points.map(a=>[...new Map(a.map(p=>[p.toArray().map(v=>Math.round(v*1e6)).join(','),p.clone()])).values()]);
  const point=new T.Vector3();runFloors={};
  for(const [name,ref] of Object.entries(actor.gaitReference))if(name.startsWith('run')){let floor=Infinity;runAnkles[name]=[Infinity,Infinity];for(const pose of ref.poses)for(let i=0;i<2;i++){runAnkles[name][i]=Math.min(runAnkles[name][i],pose[i].p.y);for(const p of soles[i])floor=Math.min(floor,point.copy(p).applyQuaternion(pose[i].q).add(pose[i].p).y);}runFloors[name]=floor;}
  ground=null;groundVelocity=0;releaseRolling();
 }
 const fallback=feet.map(f=>{const bind=new T.Matrix4().fromArray(actor.data.bones[actor.bones.indexOf(f)].inverse),p=new T.Vector3().setFromMatrixPosition(bind.clone().invert());return [-1,1].flatMap(x=>[-1,1].map(z=>new T.Vector3(p.x+x*.055,.012,p.z+z*.12).applyMatrix4(bind)));});
 setSoles(fallback);
 function sample(moving,dt,flight={},previous){
  delta.copy(root.position).sub(previous||lastPosition);const rise=delta.y;delta.y=0;const teleport=!!flight.presentationSnap||delta.length()>2||Math.abs(rise)>=.4;
  if(flight.velocity)local.set(flight.velocity.x||0,0,flight.velocity.z||0);else if(dt>0&&!teleport)local.copy(delta).multiplyScalar(1/dt);else local.set(0,0,0);
  if(!initialized&&moving&&!flight.velocity)local.set(0,0,-(flight.sprint?4.8:2.2)).applyQuaternion(root.quaternion);
  if(!moving||teleport)local.set(0,0,0);
  actualSpeed=local.length();gait.directionalWeight=0;gait.spacingCorrection=0;gait.distance+=actualSpeed*dt;local.applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert());
  // On a discontinuous spawn/reveal, do not carry a previous stride or lean
  // into the new pose. Physical position and speed remain untouched.
  if(teleport&&!flight.airborne){resetDirected();speed=turn=clock=0;runFamily=false;armedWalk=false;stationary.reset();releaseRolling();ground=null;groundVelocity=0;}
  speed+=(actualSpeed-speed)*(1-Math.exp(-dt*16));if(!moving&&speed<.04)speed=0;
  if(actualSpeed>.025)direction.copy(local).normalize();
  const yaw=Math.atan2(Math.sin(root.rotation.y-lastYaw),Math.cos(root.rotation.y-lastYaw));turn+=((dt>0&&!teleport?clamp(yaw/dt,-5,5):0)-turn)*(1-Math.exp(-dt*10));
  state.landing*=Math.exp(-dt*14);if(state.airborne&&!flight.airborne)state.landing=clamp(-state.verticalSpeed/8,0,1);
  Object.assign(state,{speed,forward:-local.z,lateral:local.x,turn,legYaw:0,backward:local.z>.15,airborne:!!flight.airborne,verticalSpeed:flight.verticalSpeed||0,teleport});
  if(flight.airborne){resetDirected();releaseRolling();state.planted.fill(false);state.supportWeight.fill(0);}
  lastPosition.copy(root.position);lastYaw=root.rotation.y;initialized=true;return state;
 }
 function landOn(foot){clock=foot===0?0:.5;atRest=0;}
 function advanceGait(hint,dt,flight){
  const sliding=!!flight.slide&&!flight.airborne,moving=actualSpeed>.025&&!flight.airborne&&!sliding,weights={};
  if(moving){
   // A gait family needs hysteresis, otherwise minor analog-stick or
   // collision velocity variation around 3.1 m/s alternates clips every
   // frame. Above ~2.4 m/s a body jogs (TROT). Keep the existing authored direction, distance clock and foot IK.
   if(flight.crouched)runFamily=false;
   else if(runFamily)runFamily=actualSpeed>TROT.sort;
   else runFamily=actualSpeed>TROT.entre||(hint==='run'&&actualSpeed>TROT.sort+.1);
   const family=flight.crouched?'crouch':runFamily?'run':'walk';
   // The armed take was recorded at about 0.9 m/s. Speeding it up 2.6x at
   // full walking speed looked hurried; use the existing brisk walk instead.
   const naturalArmedSpeed=definitions.walkRifle.mocap.speed*root.getWorldScale(new T.Vector3()).y;
   armedWalk=hint==='walkRifle'&&actualSpeed<naturalArmedSpeed*(armedWalk?1.8:1.6);
   const names=family==='crouch'?['crouchWalk','crouchBack','crouchLeft','crouchRight']:family==='run'?['run','runBack','runLeft','runRight']:[armedWalk?'walkRifle':'walk','walkBack','walkLeft','walkRight'];
   const amounts=[Math.max(0,-direction.z),Math.max(0,direction.z),Math.max(0,-direction.x),Math.max(0,direction.x)],sum=amounts.reduce((a,b)=>a+b,0);
   amounts.forEach((v,i)=>{if(v>1e-5)weights[names[i]]=v/sum;});
  }else{if(!flight.airborne)runFamily=false;weights[sliding||flight.crouched&&!flight.airborne?'crouchIdle':flight.aim||flight.firing||hint==='rifle'?'rifle':'idle']=1;}
  selection=weights;let stride=0;
  for(const [name,w] of Object.entries(weights))stride+=w*(definitions[name]?.mocap?.stridePerCycle||1);
  const size=root.getWorldScale(new T.Vector3()).y,fit=moving?strideFit(actualSpeed,stride*size,{crouched:!!flight.crouched,running:runFamily,lateral:Math.abs(direction.x),back:direction.z}):null;
  const frequency=moving?actualSpeed/(Math.max(.1,stride)*fit.facteur*size):0;
  // À l'arrêt complet, le cycle repart sur un appui : le premier pas entendu est le premier pas vu.
  if(!moving)atRest+=dt;else{if(atRest>.3)clock=Math.round(clock*2)/2;atRest=0;clock+=frequency*dt;}
  gait.authoredStride=stride;gait.opening=fit?.jambes??1;
  const motion=Object.keys(weights).sort((a,b)=>weights[b]-weights[a])[0];
  Object.assign(gait,{phase:wrap(clock),frequency,stride:stride*(fit?.facteur??1),motion});
  return {authored:true,weights,clock,phase:gait.phase,frequency,moving,motion};
 }
 function groundTarget(){
  root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),point=new T.Vector3();let floor=Infinity;
  for(let i=0;i<2;i++)for(const p of soles[i])floor=Math.min(floor,point.copy(p).applyMatrix4(feet[i].matrixWorld).applyMatrix4(inverse).y);
  let run=0,weight=0;const ankleMin=[0,0];for(const [name,value] of Object.entries(runFloors)){const w=actor.actions[name].getEffectiveWeight();run+=value*w;weight+=w;for(let i=0;i<2;i++)ankleMin[i]+=runAnkles[name][i]*w;}
  runSupport=weight>.01&&feet.some((f,i)=>point.setFromMatrixPosition(f.matrixWorld).applyMatrix4(inverse).y<=ankleMin[i]/weight+.035);
  return runSupport?floor:floor*(1-weight)+run;
 }
 function groundCorrection(target,dt){
  if(ground===null)ground=target;const omega=26,e=Math.exp(-omega*dt),change=ground-target,temp=(groundVelocity+omega*change)*dt;
  ground=target+(change+temp)*e;groundVelocity=(groundVelocity-omega*temp)*e;return ground;
 }
 function footFloor(i,q){let lowest=Infinity;const point=new T.Vector3();for(const p of soles[i])lowest=Math.min(lowest,point.copy(p).applyQuaternion(q).y);return -lowest+.004;}
 function soleClearance(flight){
  root.updateMatrixWorld(true);
  const scale=root.getWorldScale(new T.Vector3()).y,rootY=root.getWorldPosition(new T.Vector3()).y;
  const point=new T.Vector3();let minimum=Infinity;
  for(let i=0;i<2;i++){
   const p=feet[i].getWorldPosition(new T.Vector3()),q=feet[i].getWorldQuaternion(new T.Quaternion());
   for(const sole of soles[i]){
    point.copy(sole).applyQuaternion(q).multiplyScalar(scale).add(p);
    const h=flight.ground?.(point.x,point.z,rootY);
    minimum=Math.min(minimum,point.y-(Number.isFinite(h)?h:rootY));
   }
  }
  return minimum;
 }
 function plantGround(dt,flight){
  if(flight.airborne)return;
  root.updateMatrixWorld(true);const scale=root.getWorldScale(new T.Vector3()).y,rootY=root.getWorldPosition(new T.Vector3()).y;
  const height=(x,z)=>{const y=flight.ground?.(x,z,rootY);return Number.isFinite(y)?y:rootY;};
  const poses=feet.map((f,i)=>{
   const p=f.getWorldPosition(new T.Vector3()),q=f.getWorldQuaternion(new T.Quaternion());let clearance=Infinity,index=-1;
   for(let j=0;j<soles[i].length;j++){const point=soles[i][j].clone().applyQuaternion(q).multiplyScalar(scale).add(p),c=point.y-height(point.x,point.z);if(c<clearance){clearance=c;index=j;}}
   return {p,q,clearance,index,pole:knees[i].getWorldPosition(new T.Vector3()),target:p.clone()};
  });
  contactProbe.fill(-1);contactGap.fill(Infinity);
  const minimum=Math.min(...poses.map(p=>p.clearance)),running=Object.keys(selection).some(n=>n.startsWith('run'));
  // On a flat floor, retain EVERY recorded leg rotation. Only fit the whole
  // character vertically to its actual boots. There is no foot-path IK here.
  const heights=poses.map(p=>height(p.p.x,p.p.z)),e=.055*scale;
  const uneven=Math.abs(heights[0]-heights[1])>.003*scale||poses.some(p=>Math.abs(height(p.p.x+e,p.p.z)-height(p.p.x-e,p.p.z))+Math.abs(height(p.p.x,p.p.z+e)-height(p.p.x,p.p.z-e))>.003*scale);
  const idle=actualSpeed<=.025;
  if(!uneven&&!(idle&&poses.some(p=>p.clearance-minimum>.005*scale))){
   const lift=running&&!runSupport?Math.max(0,.003*scale-minimum):.003*scale-minimum;hips.position.y+=lift/scale;drop=-lift/scale;gait.pelvisDrop=drop;root.updateMatrixWorld(true);
   for(let i=0;i<2;i++){const p=poses[i],clear=p.clearance+lift;contactProbe[i]=p.index;contactGap[i]=clear;state.supportWeight[i]=1-smooth(clear/scale,.006,.03);state.planted[i]=clear<.008*scale;gait.contacts[i]={point:feet[i].getWorldPosition(new T.Vector3()),planted:state.planted[i]};}
   return;
  }
  let needed=0;
  for(let i=0;i<2;i++){
   const p=poses[i],surface=height(p.p.x,p.p.z),reachable=surface>=rootY-.5*scale;
   p.weight=reachable?(idle||p.clearance<0?1:running?1-smooth(p.clearance/scale,.01,.055):1-smooth((p.clearance-minimum)/scale,.01,.06)):0;
   const e=.055*scale,dx=height(p.p.x+e,p.p.z)-height(p.p.x-e,p.p.z),dz=height(p.p.x,p.p.z+e)-height(p.p.x,p.p.z-e);
   if(Math.abs(dx)<e&&Math.abs(dz)<e){const tilt=new T.Quaternion().setFromUnitVectors(up,new T.Vector3(-dx/(2*e),1,-dz/(2*e)).normalize());p.q.slerp(tilt.multiply(p.q.clone()),p.weight);}
   let clear=Infinity;for(const probe of soles[i]){const point=probe.clone().applyQuaternion(p.q).multiplyScalar(scale).add(p.p);clear=Math.min(clear,point.y-height(point.x,point.z));}
   const correction=clear<0?clear:clear*p.weight;p.target.y-=correction;p.target.y+=p.weight*.003*scale;
   if(p.weight>.01){
    const hip=legs[i].getWorldPosition(new T.Vector3()),reach=(knees[i].position.length()+feet[i].position.length()-.004)*scale,horizontal=(hip.x-p.target.x)**2+(hip.z-p.target.z)**2;
    needed=Math.max(needed,hip.y-p.target.y-Math.sqrt(Math.max(.001,reach*reach-horizontal)));
   }
  }
  drop=clamp(needed/scale,0,.22);hips.position.y-=drop;gait.pelvisDrop=drop;root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){
   const p=poses[i];p.pole.y-=drop*scale;
   if(p.target.distanceTo(feet[i].getWorldPosition(new T.Vector3()))>.00005)solveTwoBoneIK(legs[i],knees[i],feet[i],p.target,p.pole,root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6)));
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(p.q));
   state.planted[i]=p.weight>.95;state.supportWeight[i]=p.weight;gait.contacts[i]={point:p.target.clone(),planted:state.planted[i]};
  }
 }
 function rollingGround(dt,flight){
  if(dt<=0)return; // zero-time preview must not integrate offsets
  if(flight.airborne||flight.slide||flight.mantle||flight.preview||flight.melee||flight.arcArm||flight.presentationSnap||state.teleport){releaseRolling();return;}
  const stopped=actualSpeed<.06;
  if(stopped&&rolling.every(f=>f.offset.lengthSq()<1e-8)){releaseRolling();return;}
  root.updateMatrixWorld(true);
  const scale=root.getWorldScale(new T.Vector3()).y,rootY=root.getWorldPosition(new T.Vector3()).y;
  const height=(x,z)=>{const y=flight.ground?.(x,z,rootY);return Number.isFinite(y)?y:rootY;};
  const targets=[],poles=[],quats=[];
  // The workshop character walks in place on an imaginary treadmill.
  // Advect its existing world anchors by the belt velocity, just as a
  // translated character sees its real planted boot move relative to it.
  const belt=flight.inPlace?local.clone().applyQuaternion(root.getWorldQuaternion(freshQ)).multiplyScalar(-dt):null;
  let pelvisDrop=0;
  for(let i=0;i<2;i++){
   const f=rolling[i],foot=feet[i],p=foot.getWorldPosition(new T.Vector3()),q=foot.getWorldQuaternion(new T.Quaternion()),k=knees[i].getWorldPosition(new T.Vector3());
   const floor=height(p.x,p.z),e=.055*scale;
   // The existing vertical solver owns stair risers and edges. A world
   // anchor must never pull a foot over the side of a moving platform.
   const slope=Math.abs(height(p.x+e,p.z)-height(p.x-e,p.z))+Math.abs(height(p.x,p.z+e)-height(p.x,p.z-e));
   const flat=contactProbe[i]>=0&&slope<.012*scale&&Math.abs(floor-rootY)<.025*scale;
   const source=root.worldToLocal(p.clone()),v=f.previous?source.clone().sub(f.previous).multiplyScalar(scale/dt):null;
   f.previous=source;
   const progress=v?-v.dot(direction):0;
   const low=contactProbe[i],min=contactGap[i];
   const probePoint=j=>soles[i][j].clone().applyQuaternion(q).multiplyScalar(scale).add(p);
   // A low toe moving forward is already in swing, not another stance.
   // Preserve the gait's intended stance and both-foot support in walks.
   const stance=!stopped&&flat&&low>=0&&min<.023*scale&&progress>actualSpeed*.25;
   if(belt&&f.probe>=0)f.anchor.add(belt);
   if(stance&&f.probe<0){f.probe=low;f.anchor.copy(probePoint(low));}
   else if(stance&&f.probe!==low){
    // Transfer the anchor when contact rolls onto another part of the boot.
    f.anchor.add(probePoint(low).sub(probePoint(f.probe)));f.probe=low;
   }
   if(!flat){f.probe=-1;f.weight=0;f.offset.set(0,0,0);}
   if(stopped){f.probe=-1;f.weight=0;}
   if(f.probe>=0){
    vector.copy(f.anchor).sub(probePoint(f.probe));vector.y=0;
    const valid=stance&&vector.length()<.22*scale;
    f.weight+=(Number(valid)-f.weight)*(-Math.expm1(-dt*(valid?45:24)));
    if(!valid&&f.weight<.03){f.probe=-1;f.weight=0;}
    vector.clampLength(0,.14*scale).multiplyScalar(f.weight);
   }else vector.set(0,0,0);
   f.offset.add(localPoint.copy(vector).sub(f.offset).clampLength(0,2.4*scale*dt));
   const target=p.clone().add(f.offset);
   const hip=legs[i].getWorldPosition(new T.Vector3()),reach=hip.distanceTo(k)+k.distanceTo(p)-.001*scale;
   const horizontal=(hip.x-target.x)**2+(hip.z-target.z)**2;
   if(f.offset.lengthSq()>1e-8)pelvisDrop=Math.max(pelvisDrop,hip.y-target.y-Math.sqrt(Math.max(.001,reach*reach-horizontal)));
   targets.push(target);poles.push(k);quats.push(q);
   if(stance&&state.supportWeight[i]>.25){state.planted[i]=min<.008*scale;gait.contacts[i]={point:target.clone(),planted:state.planted[i]};}
  }
  // Soften the locked knee when the corrected support requires a little
  // extra reach. Move both legs back to their pre-correction height so
  // the other, swinging boot does not scrape the floor.
  const sink=clamp(pelvisDrop,0,.045*scale);
  if(sink>0){hips.position.y-=sink/scale;root.updateMatrixWorld(true);gait.pelvisDrop+=sink/scale;}
  for(let i=0;i<2;i++){
   const t=targets[i],hip=legs[i].getWorldPosition(new T.Vector3()),k=knees[i].getWorldPosition(new T.Vector3()),p=feet[i].getWorldPosition(new T.Vector3());
   const r=hip.distanceTo(k)+k.distanceTo(p)-.0008*scale,dy=hip.y-t.y,max=Math.sqrt(Math.max(0,r*r-dy*dy)),a=Math.hypot(t.x-hip.x,t.z-hip.z);
   if(a>max&&a>1e-8){const w=max/a;t.x=hip.x+(t.x-hip.x)*w;t.z=hip.z+(t.z-hip.z)*w;}
   if(p.distanceToSquared(t)<1e-10)continue;
   poles[i].y-=sink;
   solveTwoBoneIK(legs[i],knees[i],feet[i],t,poles[i],root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6)));
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(freshQ).invert().multiply(quats[i]));feet[i].updateWorldMatrix(false,true);
   const hit=feet[i].getWorldPosition(new T.Vector3());
   if(gait.contacts[i])gait.contacts[i].point.copy(hit);
  }
 }
 // Blend the sagittal lower-body take in the direction of travel.
 // The native mixer still owns the original pelvis, torso and grip pose.
 // At a diagonal, two independent clips may be on opposing swing phases;
 // orienting ONE sampled leg trajectory preserves its contact sequence.
 function flatForDirection(flight){
  if(!flight.ground)return true;
  const y=root.getWorldPosition(flatProbe).y;
  const x=flatProbe.x,z=flatProbe.z;
  const sample=(a,b)=>{const h=flight.ground(a,b,y);return Number.isFinite(h)?h:y;};
  const home=sample(x,z);
  for(const [a,b] of [[-.35,0],[.35,0],[0,-.35],[0,.35]])if(Math.abs(sample(x+a,z+b)-home)>.04)return false;
  return true;
 }
 function pose(dt,flight){
  if(flight.airborne||flight.slide||flight.mantle||flight.preview||flight.melee||flight.arcArm||flight.presentationSnap||state.teleport){resetDirected();return;}
  if(dt<=0)return;
  // The recorded lateral/right crouch take uses two cycles unlike
  // the lateral/left take; only conflicting pairs need a sagittal target.
  // Forward running pairs and backward walking pairs already have
  // coherent phases, and only need the rolling lock.
  const needsDirected=runFamily?direction.z>0:flight.crouched?(direction.x>0||direction.z>0):direction.z<0;
  const desired=Math.atan2(-direction.x,-direction.z),difference=headingReady?Math.atan2(Math.sin(desired-heading),Math.cos(desired-heading)):0;
  const diagonal=smooth(Math.min(Math.abs(direction.x),Math.abs(direction.z)),.08,.48);
  const target=actualSpeed>.06&&needsDirected&&diagonal>0&&flatForDirection(flight)?diagonal*(1-smooth(Math.abs(difference),.55,1.35)):0;
  diagonalAmount+=(target-diagonalAmount)*(-Math.expm1(-dt*12));
  if(!headingReady&&target>.01){heading=desired;headingReady=true;}
  else if(headingReady)heading+=difference*(-Math.expm1(-dt*14));
  if(diagonalAmount<.015)diagonalAmount=0;
  if(!diagonalAmount&&directed.every(f=>f.delta.lengthSq()<1e-8&&f.turn.angleTo(identityQ)<.001)){resetDirected();return;}
  const backwards=Math.cos(heading)<0;
  const names=backwards?['walkBack','runBack','crouchBack']:['walk','walkRifle','run','crouchWalk'];
  const ws=names.map(n=>actor.actions[n].getEffectiveWeight()),total=ws.reduce((a,b)=>a+b,0);
  const axis=new T.Vector3(0,1,0),yaw=heading+(backwards?Math.PI:0),rot=new T.Quaternion().setFromAxisAngle(axis,yaw);
  root.updateMatrixWorld(true);
  const rootQ=root.getWorldQuaternion(new T.Quaternion()),invRootQ=rootQ.clone().invert(),targets=[],poles=[],quats=[];
  for(let i=0;i<2;i++){
   const take=new T.Vector3(),pole=new T.Vector3(),footQ=new T.Quaternion();let seen=0;
   const hip=root.worldToLocal(legs[i].getWorldPosition(new T.Vector3())),f=root.worldToLocal(feet[i].getWorldPosition(new T.Vector3())),k=root.worldToLocal(knees[i].getWorldPosition(new T.Vector3())),q=feet[i].getWorldQuaternion(new T.Quaternion());
   const localQ=invRootQ.clone().multiply(q);
   const weight=diagonalAmount*smooth(total,.02,.22);
   if(weight>0){
    for(let j=0;j<names.length;j++){
     const name=names[j],w=ws[j]/total;if(w<.001)continue;
     const c=definitions[name],ref=actor.gaitReference[name],u=wrap(clock/c.mocap.cycles+c.mocap.offset)*60,sample=Math.floor(u),t=u-sample,a=ref.poses[sample][i],b=ref.poses[sample+1][i];
     const hp=a.hip.clone().lerp(b.hip,t),foot=a.p.clone().lerp(b.p,t).sub(hp),kn=a.knee.clone().lerp(b.knee,t).sub(hp),rq=a.q.clone().slerp(b.q,t);
     const amplitude=clamp(gait.authoredStride/c.mocap.stridePerCycle,.58,1.22);
     foot.z*=amplitude;kn.z*=amplitude;
     take.addScaledVector(foot.applyQuaternion(rot),w);pole.addScaledVector(kn.applyQuaternion(rot),w);
     if(!seen)footQ.copy(rot.clone().multiply(rq));else footQ.slerp(rot.clone().multiply(rq),w/(seen+w));seen+=w;
    }
    take.add(hip);pole.add(hip);
    take.x=(i===0?-1:1)*Math.max(.085,(i===0?-1:1)*take.x);
    take.sub(f).clampLength(0,.45).multiplyScalar(weight);
    pole.sub(k).clampLength(0,.36).multiplyScalar(weight);
    footQ.slerp(localQ,1-weight).multiply(localQ.clone().invert());
   }
   const d=directed[i];
   // Rate-limit only the additive correction. The recorded swing keeps its
   // original speed, even when the player reverses the requested direction.
   d.delta.add(take.sub(d.delta).clampLength(0,3.8*dt));
   d.pole.add(pole.sub(d.pole).clampLength(0,3.6*dt));
   d.turn.rotateTowards(footQ,8*dt);gait.directionalWeight=Math.max(gait.directionalWeight,diagonalAmount,d.delta.length(),d.turn.angleTo(identityQ));
   targets.push(f.add(d.delta));poles.push(k.add(d.pole));
   quats.push(rootQ.clone().multiply(d.turn).multiply(localQ));
  }
  // Opposite foot trajectories must not occupy the same space during the
  // crossfade. Use the smallest lateral correction only when needed.
  const gap=targets[1].distanceTo(targets[0]);
  if(diagonalAmount>.12&&gap<.15){const z=targets[1].z-targets[0].z,y=targets[1].y-targets[0].y,required=Math.sqrt(Math.max(0,.15*.15-z*z-y*y));const x=targets[1].x-targets[0].x;const fix=Math.max(0,required-x)*.5;targets[0].x-=fix;targets[1].x+=fix;}
  for(let i=0;i<2;i++){
   const p=feet[i].getWorldPosition(new T.Vector3()),take=root.localToWorld(targets[i]);
   if(p.distanceToSquared(take)<1e-10&&directed[i].turn.angleTo(identityQ)<.001)continue;
   solveTwoBoneIK(legs[i],knees[i],feet[i],take,root.localToWorld(poles[i]),root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6)));
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(quats[i]));feet[i].updateWorldMatrix(false,true);
  }
 }
 function separateCrossingFeet(dt,flight){
  if(dt<=0)return;
  if(flight.airborne||flight.slide||flight.mantle||flight.preview||flight.melee||flight.arcArm||flight.presentationSnap||state.teleport){spacing.fill(0);return;}
  if(actualSpeed<.06&&Math.max(...spacing)<1e-5){spacing.fill(0);return;}
  // Correct true 3D overlaps progressively as the two feet approach. Never
  // force a frontal gap if an authored cross-step already clears in depth.
  // Stable root-local lateral corrections avoid flips in the contact normal.
  const a=root.worldToLocal(feet[0].getWorldPosition(new T.Vector3())),b=root.worldToLocal(feet[1].getWorldPosition(new T.Vector3())),gap=a.distanceTo(b);
  if(gap>=.23&&spacing[0]===0&&spacing[1]===0)return;
  if(!flatForDirection(flight)){spacing.fill(0);return;}
  let required=0;
  if(gap<.23&&actualSpeed>.06){
   const y=b.y-a.y,z=b.z-a.z,limit=.15;
   required=clamp(Math.sqrt(Math.max(0,limit*limit-y*y-z*z))-(b.x-a.x),0,.20)*(1-smooth(gap,.12,.23));
  }
  const balance=clamp(.5+(state.supportWeight[1]-state.supportWeight[0])*.4,.10,.90),scale=root.getWorldScale(new T.Vector3()).y;
  for(let i=0;i<2;i++){
   const target=required*(i===0?balance:1-balance);
   spacing[i]+=clamp(target-spacing[i],-1.6*dt,1.8*dt);
   if(spacing[i]<.0001){spacing[i]=0;continue;}
   gait.spacingCorrection=Math.max(gait.spacingCorrection,spacing[i]);
   const f=feet[i],p=f.getWorldPosition(new T.Vector3()),q=f.getWorldQuaternion(new T.Quaternion()),k=knees[i].getWorldPosition(new T.Vector3()),hip=legs[i].getWorldPosition(new T.Vector3()),l=(i===0?a:b).clone();
   l.x+=(i===0?-1:1)*spacing[i];const p2=root.localToWorld(l);
   const reach=hip.distanceTo(k)+k.distanceTo(p)-.0008*scale,dy=hip.y-p2.y,max=Math.sqrt(Math.max(0,reach*reach-dy*dy)),length=Math.hypot(p2.x-hip.x,p2.z-hip.z);
   if(length>max&&length>1e-8){const w=max/length;p2.x=hip.x+(p2.x-hip.x)*w;p2.z=hip.z+(p2.z-hip.z)*w;}
   solveTwoBoneIK(legs[i],knees[i],f,p2,k,root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6)));
   f.quaternion.copy(f.parent.getWorldQuaternion(freshQ).invert().multiply(q));f.updateWorldMatrix(false,true);
   if(gait.contacts[i])gait.contacts[i].point.copy(f.getWorldPosition(new T.Vector3()));
  }
 }
 // Allonge (ou raccourcit) la foulée enregistrée dans le sens du déplacement : chaque cheville s'écarte de sa hanche,
 // le bassin descend de ce qu'il faut pour que la jambe d'appui atteigne le sol, la hauteur des pieds ne change pas.
 function openStride(dt,flight){
  if(dt<=0)return;
  const off=flight.slide||flight.mantle||flight.preview||flight.melee||flight.arcArm||flight.presentationSnap||state.teleport;
  if(off){opening=1;sinkHeld=0;gait.openingApplied=1;return;}
  // En l'air ou à l'arrêt, les jambes se referment en douceur : aucune cassure au décollage.
  opening+=((actualSpeed>.06&&!flight.airborne?gait.opening??1:1)-opening)*(-Math.expm1(-dt*9));gait.openingApplied=opening;
  if(Math.abs(opening-1)<.004&&sinkHeld<.0005){sinkHeld=0;return;}
  root.updateMatrixWorld(true);
  const scale=root.getWorldScale(new T.Vector3()).y,way=direction.clone().applyQuaternion(root.getWorldQuaternion(new T.Quaternion())).setY(0).normalize();
  const plan=feet.map((f,i)=>{
   const p=f.getWorldPosition(new T.Vector3()),hip=legs[i].getWorldPosition(new T.Vector3()),k=knees[i].getWorldPosition(new T.Vector3()),add=p.clone().sub(hip).dot(way)*(opening-1);
   return {q:f.getWorldQuaternion(new T.Quaternion()),hip,pole:k.clone().addScaledVector(way,add*.5),target:p.clone().addScaledVector(way,add),reach:(hip.distanceTo(k)+k.distanceTo(p))*.998};
  });
  let sink=0;if(!flight.airborne)for(const l of plan){const h=(l.hip.x-l.target.x)**2+(l.hip.z-l.target.z)**2;sink=Math.max(sink,l.hip.y-l.target.y-Math.sqrt(Math.max(.01,l.reach*l.reach-h)));}
  // Le bassin s'abaisse vite et remonte lentement : une marche vive plus basse, sans rebond à chaque pas.
  sinkHeld+=(clamp(sink/scale,0,.07)-sinkHeld)*(-Math.expm1(-dt*(sink/scale>sinkHeld?22:flight.airborne||actualSpeed<.06?9:1.6)));sink=sinkHeld*scale;if(sink>1e-5){hips.position.y-=sink/scale;root.updateMatrixWorld(true);}
  for(let i=0;i<2;i++){
   const l=plan[i],dy=l.hip.y-sink-l.target.y,max=Math.sqrt(Math.max(0,l.reach*l.reach-dy*dy)),a=Math.hypot(l.target.x-l.hip.x,l.target.z-l.hip.z);
   if(a>max&&a>1e-8){l.target.x=l.hip.x+(l.target.x-l.hip.x)*max/a;l.target.z=l.hip.z+(l.target.z-l.hip.z)*max/a;}
   l.pole.y-=sink*.5;
   solveTwoBoneIK(legs[i],knees[i],feet[i],l.target,l.pole,root.localToWorld(new T.Vector3(i===0?-.2:.2,.5,-.6)));
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(freshQ).invert().multiply(l.q));feet[i].updateWorldMatrix(false,true);
  }
 }
 function plant(dt,flight){
  // Sliding feet move with the body; do not capture walking support locks.
  if(flight.slide){releaseRolling();stationary.reset();drop=0;gait.pelvisDrop=0;contactProbe.fill(-1);contactGap.fill(Infinity);state.planted.fill(false);state.supportWeight.fill(0);gait.contacts.fill(null);return;}
  openStride(dt,flight);
  plantGround(dt,flight);
  rollingGround(dt,flight);
  separateCrossingFeet(dt,flight);
  // An idle lock can only retain two valid contacts. At a ledge the
  // unreachable foot must stay free even after the player comes to a stop.
  const locked=stationary.update(dt,actualSpeed<=.025&&!flight.airborne&&!flight.slide&&!flight.preview&&state.planted.every(Boolean),gait.motion);
  if(locked)for(let i=0;i<2;i++){state.planted[i]=true;state.supportWeight[i]=1;gait.contacts[i]={point:feet[i].getWorldPosition(new T.Vector3()),planted:true};}
 }
 return {state,sample,advanceGait,landOn,pose,plant,groundCorrection,groundTarget,setSoles,footFloor,soleClearance,groundOffset:()=> (ground??0)+drop};
}
