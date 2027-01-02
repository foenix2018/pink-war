import * as T from './vendor/three.webgpu.min.js';
import {solveChain} from './hero-posing.js';
import {createHeroLocomotion} from './hero-locomotion.js';
import {createHeroJump} from './hero-jump.js?v=impulsion-2';

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

// Shared authored gait, jump and ground contacts, independent of render geometry.
export function createHeroBodyMotion(model,options={}){
  const {root,actor,hips,spine,body,legs,knees,feet}=model;
  const locomotion=createHeroLocomotion(model),jump=createHeroJump(model,solveLegChain,locomotion.footFloor);
  const nativeStance=!!actor.actions?.crouchIdle&&!!actor.actions?.crouchWalk;
  let low=0,gait=0,recoilBody=0;
  // Small upper-body follow-through from actual travel, not controller input.
  // Root, limb contacts and IK constraints remain owned by the original rig.
  let inertiaReady=false,velForward=0,velSide=0,leanPitch=0,leanRoll=0;
  const axisX=new T.Vector3(1,0,0),axisZ=new T.Vector3(0,0,1),rootQ=new T.Quaternion(),parentQ=new T.Quaternion(),leanQ=new T.Quaternion(),twistQ=new T.Quaternion();
  function followThrough(dt,motion,flight,aiming){
    const f=motion.forward||0,s=motion.lateral||0;
    if(!inertiaReady||motion.teleport){inertiaReady=true;velForward=f;velSide=s;leanPitch=leanRoll=0;return;}
    if(dt<=0)return;
    const allowed=!flight.airborne&&!flight.slide&&!flight.mantle&&!flight.melee&&!flight.arcArm&&!flight.preview&&!flight.firing&&!aiming;
    const alpha=-Math.expm1(-12*dt),df=(f-velForward)*alpha/dt,ds=(s-velSide)*alpha/dt;
    velForward+=(f-velForward)*alpha;velSide+=(s-velSide)*alpha;
    const strength=flight.crouched?.50:1;
    const targetPitch=allowed?strength*clamp(df*.0045,-.047,.047):0;
    const targetRoll=allowed?strength*clamp(-ds*.0038-motion.turn*.003,-.039,.039):0;
    leanPitch+=(targetPitch-leanPitch)*(-Math.expm1(-15*dt));leanRoll+=(targetRoll-leanRoll)*(-Math.expm1(-15*dt));
    if(!allowed||Math.abs(leanPitch)+Math.abs(leanRoll)<.00015)return;
    // Convert root-frame rotations into the bone parent's frame to retain the
    // authored bone roll. The arm solver still runs after this presentation.
    root.getWorldQuaternion(rootQ);body.parent.getWorldQuaternion(parentQ).invert();
    const frame=parentQ.multiply(rootQ);leanQ.setFromAxisAngle(axisX,leanPitch);twistQ.setFromAxisAngle(axisZ,leanRoll);leanQ.multiply(twistQ);
    body.quaternion.premultiply(frame.clone().multiply(leanQ).multiply(frame.invert()));body.updateWorldMatrix(false,true);
  }
  function solveLegChain(upper,lower,end,target,pole,softness=0){
    // The flight layer starts from the recorded pose and retains bone roll.
    // Grounded locomotion never passes through this flight IK solver.
    upper.updateWorldMatrix(true,true);const hip=upper.getWorldPosition(new T.Vector3()),delta=target.clone().sub(hip);
    const reach=(lower.position.length()+end.position.length()-.004)*root.getWorldScale(new T.Vector3()).y;
    const distance=delta.length(),start=reach-.10;
    const soft=distance>start?start+.10*(1-Math.exp(-(distance-start)/.10)):distance;
    const radius=T.MathUtils.lerp(Math.min(distance,reach),soft,clamp(softness));
    if(radius<distance)target=hip.addScaledVector(delta.normalize(),radius);
    return solveChain(upper,lower,end,target,pole);
  }
  let slideAmount=0;
  // A slide is a supported low seat with the feet forward, not a crouch walk
  // with the pelvis translated through the floor. Retain the native transition
  // and solve only the two boots against the actual traversable surface.
  const SLIDE_POSE={drop:.40,pelvis:.95,spine:.42};
  const neutralBoot=feet.map(f=>root.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.getWorldQuaternion(new T.Quaternion())));
  function applySlidePose(k,flight){
    root.updateMatrixWorld(true);
    const original=feet.map(f=>({p:root.worldToLocal(f.getWorldPosition(new T.Vector3())),q:f.getWorldQuaternion(new T.Quaternion())}));
    const axis=new T.Vector3(1,0,0).transformDirection(root.matrixWorld),
      tilt=(angle,bone)=>{const wq=bone.getWorldQuaternion(new T.Quaternion()),pq=bone.parent.getWorldQuaternion(new T.Quaternion());
        bone.quaternion.copy(pq.invert().multiply(new T.Quaternion().setFromAxisAngle(axis,angle).multiply(wq)));bone.updateMatrixWorld(true);};
    hips.position.y-=SLIDE_POSE.drop*k;
    tilt(SLIDE_POSE.pelvis*k,hips);
    tilt(-SLIDE_POSE.spine*k,spine);
    const rootQ=root.getWorldQuaternion(new T.Quaternion()),scale=root.getWorldScale(new T.Vector3()).y,rootY=root.getWorldPosition(new T.Vector3()).y;
    const floor=p=>{const h=flight.ground?.(p.x,p.z,rootY);return Number.isFinite(h)?h:rootY;};
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1,bootQ=rootQ.clone().multiply(new T.Quaternion().setFromAxisAngle(axisX,.13)).multiply(neutralBoot[i]);
      const q=original[i].q.clone().slerp(bootQ,k);
      const target=original[i].p.clone().lerp(new T.Vector3(sign*.16,locomotion.footFloor(i,bootQ),i===0?-.60:-.54),k);
      const world=root.localToWorld(target.clone()),support=floor(world);
      world.y=Math.max(world.y,support+locomotion.footFloor(i,q)*scale);
      solveLegChain(legs[i],knees[i],feet[i],world,root.localToWorld(new T.Vector3(sign*.23,.57,-.62)));
      feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
      feet[i].updateWorldMatrix(false,true);
    }
    // If reach limits the target on a slope, raise the pelvis only enough
    // to clear the lowest measured sole; never move the gameplay root.
    const clearance=locomotion.soleClearance(flight);
    hips.position.y+=Math.max(0,(.004*scale-clearance)/scale);root.updateMatrixWorld(true);
  }

  function update(time,moving,recoil,dt,flight,{aiming=false,beforeJump=null,freeLeft=false}={}){
      if(flight.jetpack&&!flight.airborne)flight={...flight,airborne:true};
      const motionState=locomotion.sample(moving,dt,flight,this._lastRootPosition);this._lastRootPosition=root.position.clone();this.locomotion=motionState;
      this.jumpPose=jump.sample(dt,flight,motionState);
      // On retombe sur la jambe avant : la marche ou la course reprend depuis ce pied.
      if(this.jumpPose.landed)locomotion.landOn(this.jumpPose.lead);
      const speed=motionState.speed,travelling=moving&&speed>.08,forward=Math.abs(motionState.travelDirection.x)<.85&&!motionState.backward;
      if(flight.presentationSnap)this._runMode=false;
      this._runMode=!flight.crouched&&forward&&(!!flight.sprint||speed>(this._runMode?3.2:3.8));
      const run=this._runMode,motion=travelling&&!flight.airborne?(run?'run':aiming?'walkRifle':'walk'):aiming?'rifle':'idle';this.nativeMotion=motion;
      const gaitCycle=locomotion.advanceGait(motion,dt,flight);this.nativeMotion=gaitCycle.motion;
      actor.animateNative(time,dt,motion,1,{...gaitCycle,lockFlight:!!flight.jetpack,snap:!!flight.presentationSnap});
      low+=(Number(!!flight?.crouched)-low)*(flight.presentationSnap?1:1-Math.exp(-dt*8));this._low=low;gait+=(Number(travelling&&!flight.airborne&&!flight.slide)-gait)*(flight.presentationSnap?1:1-Math.exp(-dt*9));this._gaitWeight=gait;
      if(!flight.airborne){
        root.updateMatrixWorld(true);
        // The legacy skin is now a measurement-only source outside the scene.
        // Retain its former root-local bind frame: world elevation/scale must
        // never be subtracted from the pelvis when climbing stairs or lifts.
        options.prepareGround?.();
        const correction=locomotion.groundTarget();
        hips.position.y-=locomotion.groundCorrection(correction,dt);
      }else if(flight.airborne)hips.position.y-=locomotion.groundOffset();
      root.updateMatrixWorld(true);const footTargets=feet.map(f=>f.getWorldPosition(new T.Vector3())),footQuats=feet.map(f=>f.getWorldQuaternion(new T.Quaternion()));
      const nativeCrouch=nativeStance,lower=nativeCrouch?0:low*.265;
      hips.position.y-=lower;if(!nativeCrouch)spine.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),low*.25));
      const recoilTarget=clamp(recoil/.16);recoilBody+=(recoilTarget-recoilBody)*(flight.presentationSnap?1:1-Math.exp(-dt*(recoilTarget>recoilBody?34:16)));this._recoilBody=recoilBody;
      body.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),recoilBody*.025));
      if(lower>.001&&!flight?.airborne)for(let i=0;i<2;i++){solveLegChain(legs[i],knees[i],feet[i],footTargets[i],root.localToWorld(new T.Vector3(i===0?-.12:.12,.55,-.55)));feet[i].quaternion.copy(feet[i].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(footQuats[i]));}
      locomotion.pose(dt,flight);locomotion.plant(dt,flight);
      followThrough(dt,motionState,flight,aiming);
      slideAmount+=(Number(!!flight.slide&&!flight.airborne)-slideAmount)*(flight.presentationSnap?1:1-Math.exp(-dt*(flight.slide?16:10)));this._slide=slideAmount;
      if(slideAmount>.01&&!flight.airborne)applySlidePose(slideAmount,flight);
      beforeJump?.(gaitCycle);
      jump.pose(flight,motionState,freeLeft);
    return motionState;
  }
  return {update,setSoles:locomotion.setSoles,get low(){return low;},get recoilBody(){return recoilBody;}};
}
