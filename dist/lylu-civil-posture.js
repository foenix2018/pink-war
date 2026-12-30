// LYLU only: keep natural lumbar lordosis and shoulder girdle, without
// pushing the thorax forward. Targets are sagittal section angles measured
// on the actual civilian skeleton in the model's own coordinate system.
// The source asset faces +Z; positive X rotation of an upright segment
// moves it FORWARDS. Head orientation is restored to the authored gaze.
const RAD=Math.PI/180;
const deg=r=>r/RAD,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const POSTURE=Object.freeze([
 ['Spine','x',-3],['Chest','x',2],['Neck','x',8],['Head','x',0],
 ['LeftShoulder','y',5],['RightShoulder','y',-5],['LeftShoulder','z',-2],['RightShoulder','z',2]
]);
const PROFILES=Object.freeze({
 idle:{lumbar:-3,thorax:2,neck:14,shoulder:1},
 walk:{lumbar:-1,thorax:5,neck:16,shoulder:1},
 run:{lumbar:null,thorax:22,neck:30,shoulder:.65}
});
export function postureWeight(clip,{moving=false,sprint=false}={}){
 if(!/^civil_(idle|walk|run)/.test(clip||''))return 0;
 return !moving?1:sprint?.25:.85;
}
export function createCivilPosture(T,visual){
 const bones=new Map();visual.traverse(o=>{if(o.isBone&&!bones.has(o.name))bones.set(o.name,o);});
 const spine=bones.get('Spine'),chest=bones.get('Chest'),neck=bones.get('Neck'),head=bones.get('Head');
 const touched=[...new Set(POSTURE.map(([n])=>bones.get(n)).filter(Boolean))],saved=touched.map(()=>new T.Quaternion());
 const shoulders=POSTURE.slice(4).map(([name,axis,angle])=>({bone:bones.get(name),axis,angle})).filter(m=>m.bone);
 const body=new T.Quaternion(),inverseBody=new T.Quaternion(),parent=new T.Quaternion(),turn=new T.Quaternion(),gaze=new T.Quaternion();
 const axis=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),vector=new T.Vector3();
 let weight=0,applied=false,lumbar=PROFILES.idle.lumbar,thorax=PROFILES.idle.thorax,neckAngle=PROFILES.idle.neck,shoulderStrength=1,runBlend=0;
 function pitch(from,to){
  if(!from||!to)return 0;
  from.getWorldPosition(a);to.getWorldPosition(b);vector.subVectors(b,a).applyQuaternion(inverseBody);
  return deg(Math.atan2(vector.z,vector.y));
 }
 function rotate(bone,direction,degrees){
  if(!bone||Math.abs(degrees)<1e-5)return;
  bone.parent.getWorldQuaternion(parent);
  axis.set(+(direction==='x'),+(direction==='y'),+(direction==='z')).applyQuaternion(body).applyQuaternion(parent.invert());
  bone.quaternion.premultiply(turn.setFromAxisAngle(axis,degrees*RAD));bone.updateWorldMatrix(false,false);
 }
 return {
  get weight(){return weight;},joints:touched.map(b=>b.name),
  reset(){this.restore();weight=0;runBlend=0;lumbar=PROFILES.idle.lumbar;thorax=PROFILES.idle.thorax;neckAngle=PROFILES.idle.neck;shoulderStrength=1;},
  restore(){if(applied)touched.forEach((b,i)=>b.quaternion.copy(saved[i]));applied=false;},
  apply(target,dt,{clip='civil_idle',moving=false,sprint=false}={}){
   const f=-Math.expm1(-Math.max(0,dt)*7);
   weight+=(target-weight)*f;
   const running=sprint||/^civil_run/.test(clip),profile=running?PROFILES.run:moving||/^civil_walk/.test(clip)?PROFILES.walk:PROFILES.idle;
   runBlend+=(Number(running)-runBlend)*f;
   lumbar+=((profile.lumbar??lumbar)-lumbar)*f;thorax+=(profile.thorax-thorax)*f;neckAngle+=(profile.neck-neckAngle)*f;shoulderStrength+=(profile.shoulder-shoulderStrength)*f;
   if(weight<.002||!spine||!chest||!neck||!head)return;
   touched.forEach((bone,i)=>saved[i].copy(bone.quaternion));applied=true;
   visual.getWorldQuaternion(body);inverseBody.copy(body).invert();head.getWorldQuaternion(gaze);
   // Correct each segment after its parent, retaining spine twist and
   // breathing. Small bounds protect animated reaches and dynamic poses.
   rotate(spine,'x',clamp(lumbar-pitch(spine,chest),-8,5)*weight*(1-runBlend));
   rotate(chest,'x',clamp(thorax-pitch(chest,neck),-11,6)*weight);
   rotate(neck,'x',clamp(neckAngle-pitch(neck,head),-14,4)*weight);
   for(const m of shoulders)rotate(m.bone,m.axis,m.angle*weight*shoulderStrength);
   // Retain the exact source gaze even as the head is carried back over
   // the rib cage. This is a true change of alignment, not an extra tilt.
   head.parent.getWorldQuaternion(parent);
   head.quaternion.copy(parent.invert().multiply(gaze));head.updateWorldMatrix(false,false);
  }
 };
}
