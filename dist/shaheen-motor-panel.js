// Pink Wars: purely fictional HUD switches and model animation. No vehicle physics here.
export const MOTOR_LABELS=Object.freeze(['Avant gauche','Avant droite','Arrière gauche','Arrière droite']);
export function resetMotorPanel(e,running=false){e.moteurs=Array(4).fill(!!running);}
export const motorCount=e=>Array.isArray(e.moteurs)?e.moteurs.filter(Boolean).length:(e.phase==='vol'?4:0);
export function toggleMotor(e,i){
 if(e.mode!=='pilote'||e.phase!=='sol'||!Number.isInteger(i)||i<0||i>3)return false;
 if(!Array.isArray(e.moteurs))resetMotorPanel(e);e.moteurs[i]=!e.moteurs[i];return true;
}
export function createMotorVisual(T,rig){
 const names=['AV_G','AV_D','AR_G','AR_D'];
 const parts=rig.rotors.map((rotor,i)=>{
  // Keep the authentic Blender fan/hub mesh and its center. Add only an animation pivot.
  const pivot=new T.Group();pivot.name='Animation moteur '+names[i];const parent=rotor.parent; pivot.position.copy(rotor.position);
  parent.add(pivot);pivot.add(rotor);rotor.position.set(0,0,0);
  return {pivot,rotor,angle:0,velocity:0,pitch:0,roll:0,sign:i===0||i===3?1:-1};
 });
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function step(e,dt,input={},reduceMotion=false){
  const airborne=e.phase==='vol',k=1-Math.exp(-Math.max(0,Math.min(dt,.1))*6),forward=airborne&&!reduceMotion?clamp(input.z||0,-1,1):0,side=airborne&&!reduceMotion?clamp(input.x||0,-1,1):0;
  for(let i=0;i<parts.length;i++){
   const p=parts[i],on=Array.isArray(e.moteurs)?!!e.moteurs[i]:airborne;
   const target=on?(airborne?13:7):0;p.velocity+=(target-p.velocity)*k;
   if(!on&&p.velocity<.025)p.velocity=0;p.angle=(p.angle+p.velocity*Math.max(0,Math.min(dt,.1)))%(Math.PI*2);
   // Subtle presentation-only tilt of the existing fan/hub, never a thrust vector.
   p.pitch+=((on?side*.085:0)-p.pitch)*k;p.roll+=((on?-forward*.105:0)-p.roll)*k;
   p.pivot.rotation.set(p.pitch,0,p.roll);p.rotor.rotation.y=p.angle*p.sign;
  }
 }
 return{step,parts,snapshot:()=>parts.map(p=>({angle:p.angle,velocity:p.velocity,pitch:p.pitch,roll:p.roll}))};
}
