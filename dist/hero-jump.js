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
 const start=feet.map(()=>({p:new T.Vector3(),q:new T.Quaternion(),knee:new T.Vector3(),reach:0})),pelvis={p:new T.Vector3(),q:new T.Quaternion()},restPelvis=new T.Vector3();
 const articulated=[...legs,...knees],captured=articulated.map(b=>b.quaternion.clone());
 const neck=actor.bone?.('Neck'),elbows=['LeftForeArm','RightForeArm'].map(n=>actor.bone?.(n)),armPose=[0,1].map(()=>({swing:0,open:0,bend:0}));
 let groundY=null,rawY=null,shownY=null,groundLaunch=false,runLaunch=0,moving=0;
 let wasAirborne=false,lastVertical=0,age=0,landAge=Infinity,launched=false,lead=0,impact=0,entryWeight=0,thrust=0;
 const state={phase:'grounded',airTime:0,landingTime:0,tuck:0,compression:0,weight:0,launches:0,lead:0,lag:0,landed:false,comp:0,push:0,stride:0};
 function capture(){
  jet?.restore();
  root.updateMatrixWorld(true);const inverse=root.getWorldQuaternion(new T.Quaternion()).invert();
  for(let i=0;i<2;i++){const foot=feet[i].getWorldPosition(new T.Vector3());start[i].reach=foot.distanceTo(legs[i].getWorldPosition(new T.Vector3()))/root.getWorldScale(new T.Vector3()).y;start[i].p.copy(root.worldToLocal(foot));start[i].knee.copy(root.worldToLocal(knees[i].getWorldPosition(new T.Vector3())));start[i].q.copy(inverse).multiply(feet[i].getWorldQuaternion(new T.Quaternion()));}
  pelvis.p.copy(hips.position);pelvis.q.copy(hips.quaternion);
  articulated.forEach((b,i)=>captured[i].copy(b.quaternion));
 }
 function sample(dt,flight,locomotion=null){
  frameTime=dt;state.jetPitch=state.jetRoll=0;state.landed=false;
  // Hauteur physique : l'appelant la repose à chaque image ; sinon on retire notre propre retard.
  rawY=shownY!==null&&Math.abs(root.position.y-shownY)<1e-9?rawY:root.position.y;if(root.position.y!==rawY)root.position.y=rawY;
  const pace=locomotion?.speed||0;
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
   groundLaunch=!wasAirborne&&vy>2.5&&!flight.jetpack&&groundY!==null;runLaunch=groundLaunch?smooth(pace,1.3,3.4):wasAirborne?runLaunch*.5:0;
   age=0;landAge=Infinity;launched=vy>1;state.launches++;
   lead=Math.abs(start[0].p.z-start[1].p.z)>.025?Number(start[1].p.z<start[0].p.z):(state.launches-1)%2;
  }
  if(!airborne&&wasAirborne){capture();landAge=0;state.landed=true;impact=clamp(-lastVertical/8,.15,1);}
  if(!airborne&&flight.slide){landAge=Infinity;impact=0;}
  thrust+=(Number(airborne&&!!flight.jetpack)-thrust)*(1-Math.exp(-dt*13));state.thrust=thrust;
  state.lead=lead;moving=smooth(pace,.6,2.4);
  if(airborne){
   age+=dt;state.phase=flight.jetpack?'powered':vy>1?'takeoff':vy<-.8?'descent':'apex';
   const fold=launched?smooth(age,groundLaunch?.19:.07,groundLaunch?.40:.25):0,prepare=smooth(-vy,.6,5.2),k=T.MathUtils.lerp(1,.62,runLaunch);
   state.comp=groundLaunch?smooth(age,0,.08*k)*(1-smooth(age,.085*k,.19*k)):0;
   state.push=!launched?0:groundLaunch?smooth(age,.085*k,.185*k)*(1-smooth(age,.23,.42)):smooth(age,0,.07)*(1-smooth(age,.10,.26));
   state.stride=launched?smooth(age,.06,.26)*(1-thrust):0;
   state.tuck=fold*(1-prepare);state.weight=T.MathUtils.lerp(entryWeight,1,smooth(age,0,.12));state.compression=0;
  }else{
   state.comp=state.push=state.stride=0;landAge+=dt;state.phase=landAge<.48?'landing':'grounded';
   // Compression builds after contact, then releases over a longer interval.
   state.compression=impact*smooth(landAge,0,.085)*(1-smooth(landAge,.095,.40));
   state.weight=1-smooth(landAge,0,.20);state.tuck=0;
  }
  state.airTime=airborne?age:0;state.landingTime=Number.isFinite(landAge)?landAge:0;
  // Le saut physique part à l'appui. Le corps, lui, fléchit d'abord, pousse, puis rattrape sa vraie hauteur en plein élan.
  const rise=airborne&&groundLaunch?Math.max(0,rawY-groundY):0;
  state.lag=rise*(1-smooth(age,.10*T.MathUtils.lerp(1,.35,runLaunch),T.MathUtils.lerp(.34,.20,runLaunch)))*(flight.jetpack?0:1);
  if(!airborne){groundY=rawY;groundLaunch=false;}
  root.position.y=shownY=rawY-state.lag;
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
   const tuck=state.tuck,prepare=smooth(-lastVertical,.6,5.2),travel=locomotion.travelDirection,r=runLaunch,g=groundLaunch;
   const {comp,push,stride}=state,settle=smooth(age,0,g?T.MathUtils.lerp(.06,.15,r):.18),cruise=clamp(locomotion.speed/7,0,1);
   // Flexion, poussée sur les pointes, puis vol : le bassin descend, jaillit, et se rassemble.
   const base=restPelvis.clone();base.y+=-.25*comp*T.MathUtils.lerp(1,.42,r)+(.225*push*T.MathUtils.lerp(1,.55,r)-.03*tuck+.055*prepare*(1-.5*r))*(1-thrust);base.z+=.075*comp*(1-.6*r);
   hips.position.copy(pelvis.p.clone().lerp(base,settle));
   hips.quaternion.slerpQuaternions(pelvis.q,hips.quaternion.clone(),smooth(age,0,.28));
   const side=1-.55*Math.abs(travel.x);
   for(let i=0;i<2;i++){
    const leading=i===lead,sign=i===0?-1:1,follow=leading?1:smooth(age,.14,.36),float=Math.sin(age*5)*tuck;
    // Sur place : les deux jambes poussent, puis les genoux remontent l'un après l'autre et se déplient vers le sol.
    const pitchStand=-.85*push-(leading?.20:.42)*tuck*(1-push)-.22*prepare;
    // En course : appel sur la jambe arrière, genou avant lancé, grande foulée tenue, le talon avant cherche le sol.
    const pitchRun=leading?-.10*stride+.16*prepare:-1.0*Math.max(push,stride)*(1-.55*prepare);
    const pitch=T.MathUtils.lerp(T.MathUtils.lerp(pitchStand,pitchRun,r),.13,thrust);
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch).multiply(neutral[i]);
    const floor=footFloor(i,rootQ.clone().multiply(q)),flat=footFloor(i,rootQ.clone().multiply(neutral[i]));
    const p=new T.Vector3(sign*(.135+.022*tuck),floor+tuck*(leading?.31:.13)*follow+.012*float,.025+.035*push+tuck*(leading?-.13:.10)*follow-.05*prepare*(1-tuck)+.018*float);
    if(r>0){
     const amount=leading?(.12*push+.30*stride-.06*prepare):-(.36*Math.max(push,stride)-.16*prepare),lift=leading?.24*push+.24*stride*(1-prepare)+.02*prepare:(.05*push+.27*stride)*(1-.45*prepare);
     const run=new T.Vector3(sign*.115+travel.x*amount*.8*side,floor+lift,.02+travel.z*amount*side*1.25);
     p.lerp(run,r);
    }
    p.x=sign*Math.max(.085,sign*p.x);
    // Réacteurs : position stable, légèrement écartée, sans cycle de marche.
    p.lerp(new T.Vector3(sign*.149,flat+(leading?.17:.135),.088+(leading?-.025:.045)+travel.z*cruise*.055),thrust);
    // Pendant la flexion, les semelles restent là où elles étaient.
    if(comp>0){const keep=comp*(1-.5*r);p.x=T.MathUtils.lerp(p.x,start[i].p.x,keep);p.z=T.MathUtils.lerp(p.z,start[i].p.z,keep);}
    p.lerpVectors(start[i].p,p,settle);q.slerpQuaternions(start[i].q,q.clone(),settle);
    targets[i].p.copy(p);targets[i].q.copy(q);
   }
   // Jambes presque tendues, jamais verrouillées : l'extension ralentit en fin de course au lieu de claquer.
   root.updateMatrixWorld(true);{const size=root.getWorldScale(new T.Vector3()).y;let over=0;
    for(let i=0;i<2;i++){const hip=legs[i].getWorldPosition(new T.Vector3()),foot=root.localToWorld(targets[i].p.clone()),max=(knees[i].position.length()+feet[i].position.length())*size*.975,flatD=(hip.x-foot.x)**2+(hip.z-foot.z)**2;
     const gap=hip.y-foot.y-Math.sqrt(Math.max(.001,max*max-flatD)),soft=.05*size;over=Math.max(over,gap>soft?gap:gap>-soft?(gap+soft)**2/(4*soft):0);}
    hips.position.y-=over/size*smooth(age,.02,.10);}
   const loaded=flight.unarmed?1:.4,lean=(-.44*comp*(1-.55*r)+.13*push*(1-r)-.15*tuck*(1-r)-.15*r*stride-.10*prepare)*loaded;
   rotate(spine,T.MathUtils.lerp(lean,travel.z*.105*cruise,thrust),-travel.x*(.025+thrust*.095)*state.weight);
   rotate(body,(.025*tuck+.35*lean)*state.weight);
   if(neck)rotate(neck,-.75*lean*(1-thrust));
  }else{
   // The old contact planner used to hide this transition by retaining its
   // anchors. Blend the captured flight pose into the real clip explicitly.
   const settle=smooth(landAge,0,.20);
   for(let i=0;i<2;i++){targets[i].p.lerpVectors(start[i].p,targets[i].p,settle);targets[i].q.slerpQuaternions(start[i].q,targets[i].q.clone(),settle);}
   hips.position.y=T.MathUtils.lerp(pelvis.p.y,hips.position.y,settle);
   hips.quaternion.slerp(pelvis.q,state.weight);
   hips.position.y-=T.MathUtils.lerp(.21,.11,moving)*state.compression;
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
   const absorb=state.compression*(flight.unarmed?1:.5)*(1-.45*moving);rotate(spine,-.34*absorb);rotate(body,-.05*absorb);if(neck)rotate(neck,.27*absorb);
  }
  if(flight.unarmed){
   const {comp,push,stride}=state,prepare=airborne?smooth(-lastVertical,.6,5.2):0,r=runLaunch*(1-thrust),free=1-thrust,w=airborne?1:state.weight;
   for(const [i,arm] of arms.entries()){
    const sign=i===0?-1:1,leading=i===lead,c=state.compression*(1-.6*moving);
    // Sur place, les bras partent en arrière puis tirent le corps vers le haut ; en course, ils s'opposent aux jambes.
    const stand=launched?-.95*comp+1.85*push+.95*state.tuck*(1-push)*(1-.6*prepare)+.10*prepare:.25;
    const course=(leading?-.80:1.05)*Math.max(push,stride)*(1-.55*prepare)+.15*prepare;
    const swing=T.MathUtils.lerp(stand,course,r)*free+(.15+.31*state.tuck)*thrust;
    const open=(launched?.10+.16*push+.30*state.tuck+.62*prepare:.62)*T.MathUtils.lerp(1,.45,r)*free+.2*thrust;
    armPose[i].swing=airborne?swing:armPose[i].swing;armPose[i].open=airborne?open:armPose[i].open;
    armPose[i].bend=airborne?T.MathUtils.lerp(.30+.25*comp+.15*push+.35*state.tuck,.95,r)*free:armPose[i].bend;
    rotate(arm,armPose[i].swing*w-.30*c,sign*(armPose[i].open*w+.20*c));
    if(elbows[i])rotate(elbows[i],armPose[i].bend*w+.35*c);
   }
  }else if(freeLeft&&arms[0])rotate(arms[0],-.20*state.tuck+.10*state.compression,-.14*state.weight-.05*state.compression);
  root.updateMatrixWorld(true);
  articulated.forEach((b,i)=>b.quaternion.copy(captured[i]));root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){
   const t=targets[i],q=rootQ.clone().multiply(t.q),sign=i===0?-1:1;
   if(airborne)t.p.x=sign*Math.max(.075,sign*t.p.x);t.p.y=Math.max(t.p.y,footFloor(i,q));
   const target=root.localToWorld(t.p.clone()),pole=root.localToWorld(new T.Vector3(sign*.24,airborne?.55:.52,airborne?-.68:-.65));
   if(airborne&&age<.15)pole.lerp(root.localToWorld(start[i].knee.clone()),1-smooth(age,0,.15));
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
  if(state.jetPitch||state.jetRoll)root.updateMatrixWorld(true);
 }
 return {state,sample,pose};
}
