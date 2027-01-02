import * as T from './vendor/three.webgpu.min.js';
import {solveTwoBoneIK} from './hero-locomotion.js';

// Fit the campaign's stride to LYLU's civilian limb lengths and sneaker soles.
// A contact stays in world space while the rolling foot supports the body.
export function createCivilGait(root, joint, probes) {
  const feet=['L','R'].map((side,i)=>({
    sign:i===0?-1:1,hip:joint('Thigh_'+side),knee:joint('Shin_'+side),ankle:joint('Foot_'+side),
    shoulder:joint('UpperArm_'+side),elbow:joint('ForeArm_'+side),wrist:joint('Hand_'+side),
    probes:probes[i],anchor:new T.Vector3(),previous:new T.Vector3(),offset:new T.Vector3(),localPrevious:new T.Vector3(),contact:null,weight:0,tracked:false,
  }));
  const point=new T.Vector3(),ankle=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
  const fallback=new T.Vector3(),delta=new T.Vector3(),local=new T.Vector3(),reference=new T.Vector3();
  const rotation=new T.Quaternion(),parentRotation=new T.Quaternion(),direction=new T.Vector3(),source=new T.Vector3(),worldPosition=new T.Vector3();
  const up=new T.Vector3(0,1,0);
  let nativeOrigin=null,nativeYaw=null;
  function read({mesh,index},out){return mesh.getVertexPosition(index,out).applyMatrix4(mesh.matrixWorld);}
  function reset(){
    sinkHeld=0;nativeOrigin=null;nativeYaw=null;
    for(const f of feet){f.contact=null;f.weight=0;f.offset.set(0,0,0);f.tracked=false;}
  }
  function solveLeg(f,target,native=false){
    f.ankle.getWorldQuaternion(rotation);
    root.worldToLocal(f.knee.getWorldPosition(pole));
    if(!native)pole.x=f.sign*Math.max(.065,f.sign*pole.x);
    root.localToWorld(pole);
    root.localToWorld(fallback.set(.16*f.sign,.53,-.6));
    solveTwoBoneIK(f.hip,f.knee,f.ankle,target,pole,fallback);
    f.ankle.parent.getWorldQuaternion(parentRotation).invert();
    f.ankle.quaternion.copy(parentRotation.multiply(rotation));
    f.ankle.updateWorldMatrix(false,false);
  }
  function settleArm(f){
    root.worldToLocal(f.shoulder.getWorldPosition(reference));
    root.worldToLocal(f.wrist.getWorldPosition(target));
    // Keep the unarmed counter-swing but give the hand room outside the chest.
    const lateral=f.sign*Math.max(.145,.73*f.sign*reference.x,f.sign*target.x);
    const forward=Math.max(target.z,reference.z-.43);
    if(Math.abs(lateral-target.x)+Math.abs(forward-target.z)<.001)return;
    target.set(lateral,target.y,forward);
    f.elbow.getWorldPosition(pole);
    root.localToWorld(fallback.set(.40*f.sign,reference.y-.3,reference.z+.08));
    solveTwoBoneIK(f.shoulder,f.elbow,f.wrist,root.localToWorld(target),pole,fallback);
  }
  // Ouvre les jambes dans le sens de la marche autour de chaque hanche ; le bassin descend juste assez pour que
  // l'appui reste au sol. restore() rend le bassin au mélangeur avant l'image suivante.
  const pelvis=feet[0].hip.parent,pelvisSaved=new T.Vector3(),parentScale=new T.Vector3(),parentTurn=new T.Quaternion(),shift=new T.Vector3();let pelvisMoved=false;
  function restore(){if(pelvisMoved){pelvis.position.copy(pelvisSaved);pelvisMoved=false;}}
  let sinkHeld=0;
  function openStride(opening,dt){
    if(Math.abs(opening-1)<.004&&sinkHeld<.0005){sinkHeld=0;return;}
    let sink=0;
    const plan=feet.map(f=>{
      const hip=f.hip.getWorldPosition(new T.Vector3()),knee=f.knee.getWorldPosition(new T.Vector3()),p=f.ankle.getWorldPosition(new T.Vector3());
      const reach=(hip.distanceTo(knee)+knee.distanceTo(p))*.998,goal=p.clone().addScaledVector(direction,shift.copy(p).sub(hip).dot(direction)*(opening-1));
      sink=Math.max(sink,hip.y-goal.y-Math.sqrt(Math.max(.01,reach*reach-(hip.x-goal.x)**2-(hip.z-goal.z)**2)));
      return {f,hip,goal,reach};
    });
    // Le bassin s'abaisse vite et remonte lentement : pas de rebond à chaque pas.
    sinkHeld+=(Math.min(.06,Math.max(0,sink))-sinkHeld)*(-Math.expm1(-dt*(sink>sinkHeld?22:1.6)));sink=sinkHeld;
    if(sink>1e-5){
      pelvisSaved.copy(pelvis.position);pelvisMoved=true;
      pelvis.parent.getWorldQuaternion(parentTurn).invert();pelvis.parent.getWorldScale(parentScale);
      pelvis.position.add(shift.set(0,-sink,0).applyQuaternion(parentTurn).divide(parentScale));pelvis.updateWorldMatrix(false,true);
    }
    for(const {f,hip,goal,reach} of plan){
      const dy=hip.y-sink-goal.y,max=Math.sqrt(Math.max(0,reach*reach-dy*dy)),a=Math.hypot(goal.x-hip.x,goal.z-hip.z);
      if(a>max&&a>1e-8){goal.x=hip.x+(goal.x-hip.x)*max/a;goal.z=hip.z+(goal.z-hip.z)*max/a;}
      solveLeg(f,goal,true);
    }
    root.updateMatrixWorld(true);
  }
  function update(dt,locomotion,ground,floor,speed,{native=false,opening=1}={}){
    if(dt<=0)return;
    const sideStep=Math.abs(locomotion.lateral||0)>Math.abs(locomotion.forward||0);
    const contactSpeed=sideStep?1.26+.26*speed:.56+.22*speed;
    root.updateMatrixWorld(true);
    if(native){
      root.getWorldPosition(worldPosition);const yaw=locomotion.bodyYaw??root.rotation.y;
      if(nativeOrigin&&(worldPosition.distanceTo(nativeOrigin)>1.1||Math.abs(worldPosition.y-nativeOrigin.y)>.30||Math.abs(Math.atan2(Math.sin(yaw-nativeYaw),Math.cos(yaw-nativeYaw)))>.5))reset();
      if(nativeOrigin)nativeOrigin.copy(worldPosition);else nativeOrigin=worldPosition.clone();nativeYaw=yaw;
      direction.set(locomotion.lateral||0,0,-(locomotion.forward||0)).applyAxisAngle(up,root.rotation.y);if(direction.lengthSq()>1e-8)direction.normalize();
      // Native civil clips are authored for this exact civilian model.
      // Ground clearance is measured from the real sneaker vertices, not
      // from campaign boot weights or the armour skeleton.
      openStride(opening,dt);
    }
    for(const [i,f] of feet.entries()){
      f.ankle.getWorldPosition(ankle);
      root.worldToLocal(local.copy(ankle));
      const lane=f.sign*Math.max(.073,f.sign*local.x);
      if(!native&&Math.abs(lane-local.x)>.001){
        local.x=lane;
        solveLeg(f,root.localToWorld(target.copy(local)));
        f.ankle.getWorldPosition(ankle);
      }
      const height=ground?.(ankle.x,ankle.z,floor)??floor;
      let lowest=null,min=Infinity;
      for(const probe of f.probes){
        read(probe,point);
        if(point.y<min){lowest=probe;min=point.y;}
      }
      const ankleSpeed=f.tracked?Math.hypot(ankle.x-f.previous.x,ankle.z-f.previous.z)/dt:Infinity;
      if(native)source.copy(ankle).sub(worldPosition);else source.copy(local);
      const progress=f.tracked?-target.copy(source).sub(f.localPrevious).dot(direction)/dt:0;
      f.localPrevious.copy(source);f.previous.copy(ankle);f.tracked=true;
      const clearance=min-height;
      const nearFloor=lowest&&clearance<.024&&clearance>(native?-.15:-.08);
      const reachable=Math.abs(height-floor)<.035;
      const supporting=native
        ?reachable&&nearFloor&&speed>.055&&progress>speed*.22
        :nearFloor&&(locomotion.supportWeight[i]>.48||clearance<.008)&&ankleSpeed<contactSpeed;
      if(native&&f.contact&&supporting&&f.contact!==lowest){
        read(lowest,point);read(f.contact,reference);f.anchor.add(point.sub(reference));f.contact=lowest;
      }
      if(!f.contact&&supporting){
        f.contact=lowest;
        read(lowest,f.anchor);
      }

      // Keep using the actual vertex that touched down, even as the heel
      // rolls. Lift and swing progressively release the ground constraint.
      delta.set(0,0,0);
      if(f.contact){
        read(f.contact,point);
        delta.subVectors(f.anchor,point);delta.y=0;
        root.worldToLocal(local.copy(ankle).add(delta));
        const planted=supporting&&delta.lengthSq()<.0196&&(native||f.sign*local.x>.065);
        f.weight+=(Number(planted)-f.weight)*(1-Math.exp(-dt*(planted?42:25)));
        delta.clampLength(0,.14).multiplyScalar(f.weight);
        if(f.weight<.025){f.contact=null;f.weight=0;}
      }
      // Fade the correction itself at heel lift. The height follows the
      // current lowest part of the sole, which can move from heel to toe.
      f.offset.add(target.subVectors(delta,f.offset).clampLength(0,1.8*dt));
      delta.copy(f.offset);
      if(nearFloor&&(!native||reachable))delta.y=(.002-clearance)*(.002>clearance?1:f.weight);
      if(delta.lengthSq()<1e-8)continue;
      root.worldToLocal(local.copy(ankle).add(delta));
      if(!native)local.x=f.sign*Math.max(.073,f.sign*local.x);
      solveLeg(f,root.localToWorld(target.copy(local)),native);
    }
    if(!native&&speed>.16)for(const f of feet)settleArm(f);
  }
  return {update,reset,restore};
}
