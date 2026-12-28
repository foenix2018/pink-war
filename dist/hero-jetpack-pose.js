import * as T from './vendor/three.webgpu.min.js';

// Root axes: -Z is forward. Pitch is visual only, about the pelvis.
// A walking stick already produces sustained flight; sprint adds the last 14°.
const {smoothstep,degToRad}=T.MathUtils;
export function jetpackPitch(forward){
 if(!Number.isFinite(forward))return 0;
 const v=Math.abs(forward);
 return forward>=0
  ?-degToRad(55*smoothstep(v,.12,2.2)+14*smoothstep(v,2.2,4.8))
  : degToRad(36*smoothstep(v,.12,1.65)+10*smoothstep(v,1.65,3.6));
}

// Analytic critical damping: no overshoot or frame-count dependent easing.
export function stepFlightLean(state,target,dt,rate){
 const error=state.pitch-target,term=state.rate+rate*error,decay=Math.exp(-rate*dt);
 state.pitch=target+(error+term*dt)*decay;
 state.rate=(state.rate-term*rate*dt)*decay;
 if(Math.abs(state.pitch-target)<1e-5&&Math.abs(state.rate)<1e-4){state.pitch=target;state.rate=0;}
}

export function createJetpackPose({actor,hips,legs,knees,feet}){
 const axis=new T.Vector3(1,0,0),q=new T.Quaternion(),local=new T.Quaternion();
 const lean={pitch:0,rate:0},extension={pitch:0,rate:0};
 // Convert each correction from the authored character frame to the bone's
 // parent frame once. Never scale the skeleton or rotate the collision root.
 const joint=name=>{
  const bone=actor.bone(name);
  if(!bone)return null;
  const i=actor.bones.indexOf(bone),data=actor.data.bones[i];
  const rest=new T.Quaternion().fromArray(data.q);
  const inverse=new T.Quaternion();
  if(data.parent>=0)inverse.setFromRotationMatrix(new T.Matrix4().fromArray(actor.data.bones[data.parent].inverse)).normalize();
  return {bone,rest,x:axis.clone().applyQuaternion(inverse)};
 };
 const pelvis=joint('Hips'),back=['Spine','Spine1','Spine2'].map(joint),neck=joint('Neck'),head=joint('Head');
 const limbs=['Left','Right'].map(side=>['UpLeg','Leg','Foot','Arm','ForeArm'].map(k=>joint(side+k)));
 const captureBones=[hips,...legs,...knees,...feet],before=captureBones.map(b=>b.quaternion.clone());
 let applied=false;
 function restore(){
  // Landing and another airborne impulse use the underlying jump as their
  // source. Capturing the overlay too would apply the tilt twice.
  if(applied)for(let i=0;i<before.length;i++)captureBones[i].quaternion.copy(before[i]);
  applied=false;
 }
 function tilt(part,angle,blend){
  if(!part)return;
  local.copy(part.bone.quaternion).slerp(part.rest,blend);
  part.bone.quaternion.copy(local.premultiply(q.setFromAxisAngle(part.x,angle)));
 }
 function apply(dt,flight,motion,state,freeLeft){
  const powered=flight.jetpack&&flight.airborne&&!flight.fall;
  const target=powered?jetpackPitch(motion.forward):0;
  const stretch=smoothstep(Math.abs(target),0,.62);
  if(flight.fall||flight.mantle||flight.presentationSnap||motion.teleport){
   lean.pitch=flight.presentationSnap?target:0;lean.rate=0;
   extension.pitch=flight.presentationSnap?stretch:0;extension.rate=0;
  }else{
   const response=flight.airborne?(powered?13:21):26;
   stepFlightLean(lean,target,dt,response);
   // Direction reversals pass through vertical with the legs still extended.
   stepFlightLean(extension,stretch,dt,response);
  }
  const p=lean.pitch*(flight.airborne?1:state.weight);
  state.jetPitch=p;
  const w=extension.pitch*(flight.airborne?1:state.weight);
  applied=w>0||p!==0;
  if(!applied)return;
  for(let i=0;i<before.length;i++)before[i].copy(captureBones[i].quaternion);
  tilt(pelvis,p,w);
  // Extend the spine and divide the remaining gaze compensation between
  // neck and helmet. Looking forward leaves the weapon IK its own aim.
  for(const section of back)tilt(section,-p*.055,w);
  tilt(neck,-p*.37,w);
  tilt(head,-p*.40,w);
  for(let i=0;i<2;i++){
   const [thigh,shin,foot,arm,fore]=limbs[i];
   // A narrow split, soft knees and toes pointed along the slipstream.
   // Keep the trailing boot slightly lower than the other one.
   const offset=(i===0 ? .080 : -.065)*w;
   tilt(thigh,.095*w+offset,w);
   tilt(shin,-.19*w,w);
   tilt(foot,-.41*w,w);
   if(flight.unarmed||(i===0&&freeLeft&&!flight.arcArm)){
    tilt(arm,(-.22*w-.14*p),w);
    tilt(fore,.12*w,w);
   }
  }
 }
 return {apply,restore};
}
