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
    nativeOrigin=null;nativeYaw=null;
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
  function update(dt,locomotion,ground,floor,speed,{native=false}={}){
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
  return {update,reset};
}
