import {createJetpackPose} from './hero-jetpack-pose.js';
import * as T from './vendor/three.webgpu.min.js';

const smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp;

// A flight layer on the original RLH bones. Physics owns the root trajectory;
// this layer only poses the body, with the same leg IK and boot contact frame.
export function createHeroJump(model,solveChain,footFloor){
 const {root,actor,hips,spine,body,legs,knees,feet,arms}=model;
 root.updateMatrixWorld(true);
 let jet=null,frameTime=0,seedAirbornePose=false;
 const inverseRoot=root.getWorldQuaternion(new T.Quaternion()).invert();
 const neutral=feet.map(f=>inverseRoot.clone().multiply(f.getWorldQuaternion(new T.Quaternion())));
 const start=feet.map(()=>({p:new T.Vector3(),q:new T.Quaternion(),reach:0})),pelvis={p:new T.Vector3(),q:new T.Quaternion()},restPelvis=new T.Vector3();
 const articulated=[...legs,...knees],captured=articulated.map(b=>b.quaternion.clone());
 let wasAirborne=false,lastVertical=0,age=0,landAge=Infinity,launched=false,lead=0,impact=0,entryWeight=0,thrust=0;
 const state={phase:'grounded',airTime:0,landingTime:0,tuck:0,compression:0,weight:0,launches:0};
 function capture(){
  jet?.restore();
  root.updateMatrixWorld(true);const inverse=root.getWorldQuaternion(new T.Quaternion()).invert();
  for(let i=0;i<2;i++){const foot=feet[i].getWorldPosition(new T.Vector3());start[i].reach=foot.distanceTo(legs[i].getWorldPosition(new T.Vector3()))/root.getWorldScale(new T.Vector3()).y;start[i].p.copy(root.worldToLocal(foot));start[i].q.copy(inverse).multiply(feet[i].getWorldQuaternion(new T.Quaternion()));}
  pelvis.p.copy(hips.position);pelvis.q.copy(hips.quaternion);
  articulated.forEach((b,i)=>captured[i].copy(b.quaternion));
 }
 function sample(dt,flight){
  frameTime=dt;state.jetPitch=0;
  const airborne=!!flight.airborne,vy=Number.isFinite(flight.verticalSpeed)?flight.verticalSpeed:0;
  // A revealed/checkpointed rig can have been invisible for an entire jump.
  // Discard the old compression/boost, and seed a current airborne pose from
  // the fresh native base after the mixer runs. This is not a new impulse.
  if(flight.presentationSnap){
   jet?.restore();jet=null;wasAirborne=airborne;lastVertical=vy;
   landAge=Infinity;impact=0;entryWeight=airborne?1:0;
   launched=airborne&&vy>1;age=airborne?.24:0;lead=state.launches%2;
   thrust=airborne&&flight.jetpack?1:0;seedAirbornePose=airborne;
  }
  // A second impulse (double jump / wall rebound) starts from the current
  // airborne pose instead of snapping the legs back to the standing pose.
  if(airborne&&(!wasAirborne||vy-lastVertical>2.5)){
   capture();if(!wasAirborne)restPelvis.copy(pelvis.p);entryWeight=wasAirborne?state.weight:0;
   age=0;landAge=Infinity;launched=vy>1;state.launches++;
   lead=Math.abs(start[0].p.z-start[1].p.z)>.025?Number(start[1].p.z<start[0].p.z):(state.launches-1)%2;
  }
  if(!airborne&&wasAirborne){capture();landAge=0;impact=clamp(-lastVertical/8,.15,1);}
  if(!airborne&&flight.slide){landAge=Infinity;impact=0;}
  thrust+=(Number(airborne&&!!flight.jetpack)-thrust)*(1-Math.exp(-dt*13));state.thrust=thrust;
  if(airborne){
   age+=dt;state.phase=flight.jetpack?'powered':vy>1?'takeoff':vy<-.8?'descent':'apex';
   const fold=launched?smooth(age,.07,.25):0,prepare=smooth(-vy,.6,5.2);
   state.tuck=fold*(1-prepare);state.weight=T.MathUtils.lerp(entryWeight,1,smooth(age,0,.12));state.compression=0;
  }else{
   landAge+=dt;state.phase=landAge<.48?'landing':'grounded';
   // Compression builds after contact, then releases over a longer interval.
   state.compression=impact*smooth(landAge,0,.085)*(1-smooth(landAge,.095,.40));
   state.weight=1-smooth(landAge,0,.20);state.tuck=0;
  }
  state.airTime=airborne?age:0;state.landingTime=Number.isFinite(landAge)?landAge:0;
  wasAirborne=airborne;lastVertical=vy;return state;
 }
 function rotate(bone,x=0,z=0){
  const world=root.getWorldQuaternion(new T.Quaternion()),parent=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
  const rotation=world.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(x,0,z))).multiply(world.invert());
  bone.quaternion.premultiply(parent.clone().multiply(rotation).multiply(parent.invert()));bone.updateWorldMatrix(false,true);
 }
 function pose(flight,locomotion,freeLeft=false){
  if(state.phase==='grounded'){jet=null;seedAirbornePose=false;return;}
  if(seedAirbornePose){capture();restPelvis.copy(pelvis.p);seedAirbornePose=false;}
  root.updateMatrixWorld(true);const airborne=!!flight.airborne,rootQ=root.getWorldQuaternion(new T.Quaternion());
  const nativeRotations=articulated.map(b=>b.quaternion.clone()),nativeFeet=feet.map(f=>f.getWorldQuaternion(new T.Quaternion()));
  const targets=feet.map(f=>({p:root.worldToLocal(f.getWorldPosition(new T.Vector3())),q:rootQ.clone().invert().multiply(f.getWorldQuaternion(new T.Quaternion()))}));
  if(airborne){
   const tuck=state.tuck,push=launched?(1-smooth(age,.065,.17)):0,prepare=smooth(-lastVertical,.6,5.2),travel=locomotion.travelDirection;
   const running=clamp(locomotion.speed/7,0,1),settle=smooth(age,0,.18);
   hips.position.copy(pelvis.p.clone().lerp(restPelvis.clone().add(new T.Vector3(0,.018*push-.025*tuck,0)),settle));
   hips.quaternion.copy(pelvis.q);
   for(let i=0;i<2;i++){
    const leading=i===lead,sign=i===0?-1:1;
    // One knee leads, the other follows. Forward, lateral and backward jumps
    // share anatomical forward knee poles without cycling a walk in mid-air.
    const follow=leading?1:smooth(age,.09,.30),float=Math.sin(age*5)*tuck;
    const base=footFloor(i,rootQ.clone().multiply(neutral[i]));
    const p=new T.Vector3(sign*(.135+.022*tuck),base+tuck*(leading?.27:.18)*follow+.012*float,.025);
    p.x+=travel.x*tuck*(leading?.07:-.035)*running;
    p.z+=tuck*(leading?-.12:.085)*follow+travel.z*tuck*(leading?.065:-.035)*running+.018*float;
    p.z+=push*(leading?-.015:.035);p.x=sign*Math.max(.085,sign*p.x);
    // Powered flight has a stable, slightly split stance instead of repeating
    // locomotion. Stick direction biases the pose without rotating a gait cycle.
    p.lerp(new T.Vector3(sign*.149,base+(leading?.17:.135),.088+(leading?-.025:.045)+travel.z*running*.055),thrust);
    const pitch=T.MathUtils.lerp((-.19*push-tuck*(leading?.08:.20))*(1-prepare),.13,thrust);
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch).multiply(neutral[i]);
    p.lerpVectors(start[i].p,p,settle);q.slerpQuaternions(start[i].q,q.clone(),settle);
    targets[i].p.copy(p);targets[i].q.copy(q);
   }
   rotate(spine,T.MathUtils.lerp(-.045*push-.13*tuck-.04*prepare+.02*Math.sin(age*5)*tuck,travel.z*.105*running,thrust)*state.weight,-travel.x*(.025+thrust*.095)*state.weight);
   rotate(body,.025*tuck*state.weight);
  }else{
   // The old contact planner used to hide this transition by retaining its
   // anchors. Blend the captured flight pose into the real clip explicitly.
   const settle=smooth(landAge,0,.20);
   for(let i=0;i<2;i++){targets[i].p.lerpVectors(start[i].p,targets[i].p,settle);targets[i].q.slerpQuaternions(start[i].q,targets[i].q.clone(),settle);}
   hips.position.y=T.MathUtils.lerp(pelvis.p.y,hips.position.y,settle);
   hips.quaternion.slerp(pelvis.q,state.weight);
   hips.position.y-=.14*state.compression;
   root.updateMatrixWorld(true);const scale=root.getWorldScale(new T.Vector3()).y;let lower=0;
   // Preserve the knee bend at touchdown while the true support points take
   // over. Extending the legs four centimetres in one frame made them snap.
   for(let i=0;i<2;i++){
    if(!locomotion.planted[i])continue;
    const hip=legs[i].getWorldPosition(new T.Vector3()),foot=root.localToWorld(targets[i].p.clone());
    const reach=T.MathUtils.lerp(start[i].reach,knees[i].position.length()+feet[i].position.length()-.004,smooth(landAge,0,.40))*scale;
    const horizontal=(hip.x-foot.x)**2+(hip.z-foot.z)**2;lower=Math.max(lower,hip.y-foot.y-Math.sqrt(Math.max(.001,reach*reach-horizontal)));
   }
   hips.position.y-=Math.max(0,lower)/scale;
   rotate(spine,-.14*state.compression);rotate(body,.035*state.compression);
  }
  if(flight.unarmed){
   const push=airborne&&launched?1-smooth(age,.065,.17):0;
   for(const [i,arm] of arms.entries()){
    const side=i===0?-1:1,leadSwing=i===lead?.08:-.08;
    rotate(arm,(.55*push+(.31+leadSwing)*state.tuck+.15)*state.weight+.25*state.compression,side*(.13*state.weight+.10*state.tuck));
   }
  }else if(freeLeft&&arms[0])rotate(arms[0],-.20*state.tuck+.10*state.compression,-.14*state.weight-.05*state.compression);
  root.updateMatrixWorld(true);
  articulated.forEach((b,i)=>b.quaternion.copy(captured[i]));root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){
   const t=targets[i],q=rootQ.clone().multiply(t.q),sign=i===0?-1:1;
   if(airborne)t.p.x=sign*Math.max(.075,sign*t.p.x);t.p.y=Math.max(t.p.y,footFloor(i,q));
   const target=root.localToWorld(t.p.clone()),pole=root.localToWorld(new T.Vector3(sign*.24,airborne?.55:.52,airborne?-.68:-.65));
   solveChain(legs[i],knees[i],feet[i],target,pole,airborne?state.tuck:0);
   feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
  }
  if(!airborne){
   const weight=Math.max(state.weight,state.compression),solvedFeet=feet.map(f=>f.getWorldQuaternion(new T.Quaternion())),solvedRotations=articulated.map(b=>b.quaternion.clone());
   articulated.forEach((b,i)=>b.quaternion.slerpQuaternions(nativeRotations[i],solvedRotations[i],weight));root.updateMatrixWorld(true);
   for(let i=0;i<2;i++){const q=nativeFeet[i].slerp(solvedFeet[i],weight);feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));}
   root.updateMatrixWorld(true);let raise=0;
   for(let i=0;i<2;i++){const p=root.worldToLocal(feet[i].getWorldPosition(new T.Vector3()));raise=Math.max(raise,footFloor(i,feet[i].getWorldQuaternion(new T.Quaternion()))-p.y);}
   hips.position.y+=Math.max(0,raise);root.updateMatrixWorld(true);
  }
  if(flight.jetpack&&!jet)jet=createJetpackPose(model);
  jet?.apply(frameTime,flight,locomotion,state,freeLeft);
  if(state.jetPitch)root.updateMatrixWorld(true);
 }
 return {state,sample,pose};
}
