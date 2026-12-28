// Reusable joint posing without importing the full body/animation payload.
import * as T from './vendor/three.webgpu.min.js';
import {GRIP} from './hands.js';
// Stage VI. Scale around the real wrist in RLH anatomical axes (across, length, thickness).
// Only detached gloves use this fit. The weapon's grip and support hand retain their calibration.
export const SIX_HAND=Object.freeze({
 width:.955,length:.89,depth:1.01,roll:.52,
 pose:Object.freeze({index:.315,middle:.37,ring:.425,pinky:.47,thumbCurl:.29,thumbOpp:.17,spread:.27,wristFlex:1,wristSide:0})
});
export function settleSixHand(rig,dt=Infinity){
 // Keep the natural easing out of a punch. Static inspections settle immediately.
 const thumb=rig.pouce.base.rotation,oldX=thumb.x,oldZ=thumb.z,k=1-Math.exp(-20*dt);
 rig.pose(SIX_HAND.pose);
 rig.maj(dt);
 thumb.set(oldX+(-.21-oldX)*k,0,oldZ+(.32-oldZ)*k);
}
export function fitFreeGlove(native,six){
 const sign=native.scale.x<0?-1:1;
 if(six)native.scale.set(sign*SIX_HAND.width,SIX_HAND.length,SIX_HAND.depth);
 else native.scale.set(sign*.81,.81,.81);
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function orient(bone,child,target){
  bone.updateWorldMatrix(true,true);const origin=bone.getWorldPosition(new T.Vector3()),from=child.getWorldPosition(new T.Vector3()).sub(origin),to=target.clone().sub(origin);
  if(from.lengthSq()<1e-10||to.lengthSq()<1e-10)return;
  const world=bone.getWorldQuaternion(new T.Quaternion()),parent=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
  bone.quaternion.copy(parent.multiply(new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()).multiply(world)));bone.updateWorldMatrix(false,true);
}
export function solveChain(upper,lower,end,target,pole){
  upper.updateWorldMatrix(true,true);const s=upper.getWorldPosition(new T.Vector3()),k=lower.getWorldPosition(new T.Vector3()),w=end.getWorldPosition(new T.Vector3()),a=s.distanceTo(k),b=k.distanceTo(w),direction=target.clone().sub(s),length=direction.length(),d=clamp(length,Math.abs(a-b)+.001,a+b-.001);direction.normalize();
  const normal=pole.clone().sub(s).addScaledVector(direction,-pole.clone().sub(s).dot(direction)).normalize();
  const along=(a*a-b*b+d*d)/(2*d),bend=Math.sqrt(Math.max(0,a*a-along*along)),elbow=s.clone().addScaledVector(direction,along).addScaledVector(normal,bend),wrist=s.clone().addScaledVector(direction,d);
  orient(upper,lower,elbow);orient(lower,end,wrist);return {elbow,wrist,upperLength:a,foreLength:b};
}

// Neutral inspection stance only. Gameplay continues to use the weapon IK.
export function poseUnarmedForInspection(model,gloves,dt=.016,{mirrorFromRight=true}={}){
  const {root,actor}=model,six=model.equipmentLevel===6;
  // Inspection is a stable, exactly frontal stance, rather than a random
  // frame of the breathing/weapon animation. Movement selections stay native.
  for(let i=0;i<actor.bones.length;i++){
    actor.bones[i].position.fromArray(actor.data.bones[i].p);
    actor.bones[i].quaternion.fromArray(actor.data.bones[i].q);
  }
  actor.allongerCou?.();
  root.updateMatrixWorld(true);
  for(let i=0;i<2;i++){
    const sign=i===0?-1:1,foot=model.feet[i];
    const orientation=foot.getWorldQuaternion(new T.Quaternion());
    const target=root.worldToLocal(foot.getWorldPosition(new T.Vector3()));
    target.x=sign*.185;
    solveChain(model.legs[i],model.knees[i],foot,root.localToWorld(target),
      root.localToWorld(new T.Vector3(sign*.22,.54,-.35)));
    foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation));
  }
  for(let i=0;i<2;i++){
    const side=i===0?'Left':'Right',sign=i===0?-1:1;
    const upper=actor.bone(side+'Arm'),fore=actor.bone(side+'ForeArm'),hand=actor.bone(side+'Hand');
    const target=root.localToWorld(new T.Vector3(sign*(six ? .306:.315),six?1.012:1.005,six?-.076:-.035));
    const pole=root.localToWorld(new T.Vector3(sign*.43,1.18,.045));
    solveChain(upper,fore,hand,target,pole);
    const glove=gloves?.[i];
    // AR can request the native neutral skeleton pose without adding game-grip adapters.
    if(!glove)continue;
    glove.userData.animate({relax:.85},dt);
    root.updateMatrixWorld(true);
    const p=root.worldToLocal(hand.getWorldPosition(new T.Vector3()));
    // The native hand's bind roll belongs to its weapon pose. A relaxed
    // inspection hand needs fingers down, thumb forward (-Z), palm inward.
    // RLH's own anatomical frame is +Y fingers, -X thumb, +Z knuckles.
    // Reflect once in character space: the nested mirrored adapter otherwise
    // reverses the left palm a second time.
    const native=glove.userData.rlh;
    native.scale.x=Math.abs(native.scale.x);
    fitFreeGlove(native,six);
    if(six)settleSixHand(glove.userData.rig);
    const anatomical=new T.Matrix4().makeBasis(
      new T.Vector3(0,0,1),new T.Vector3(0,-1,0),new T.Vector3(1,0,0));
    if(six)anatomical.premultiply(new T.Matrix4().makeRotationY(SIX_HAND.roll));
    const adapter=new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromRotationMatrix(anatomical).multiply(native.quaternion.clone().invert()));
    if(i===0)adapter.premultiply(new T.Matrix4().makeScale(-1,1,1));
    adapter.decompose(new T.Vector3(),glove.quaternion,glove.scale);
    glove.userData.setBasePosition(p.sub(new T.Vector3(...GRIP.wrist)
      .multiply(glove.scale).applyQuaternion(glove.quaternion)).toArray());
    glove.visible=true;
  }
  // The glove adapter uses one right-hand mesh plus an outer reflection for
  // the left hand. Mirror the complete neutral frame so their resting shapes
  // agree as well as their wrist attachment points.
  if(mirrorFromRight&&gloves?.[0]&&gloves?.[1]){
    gloves[1].updateWorldMatrix(true,false);
    const leftFrame=new T.Matrix4().makeScale(-1,1,1)
      .multiply(root.matrixWorld.clone().invert()).multiply(gloves[1].matrixWorld);
    leftFrame.decompose(gloves[0].position,gloves[0].quaternion,gloves[0].scale);
  }
  model.gun.visible=false;model.freeHand.visible=false;
}
