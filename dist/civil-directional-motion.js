import {TROT,strideFit} from './player-footfall-cadence.js?v=allure-1';
// Measured on both native civilian GLBs, using their actual ankle traces.
// All clips begin near the same left-leg forward phase. Crouch forward/back
// include two gait cycles, so clip-normalized phase alone is not homologous.
const PHASE=Object.freeze({
 walk:[1,.060],run:[1,.978],walkBack:[1,.060],runBack:[1,.036],
 walkLeft:[1,.076],walkRight:[1,.075],runLeft:[1,.980],runRight:[1,.005],
 crouchWalk:[2,.026],crouchBack:[2,.004],crouchLeft:[1,.094],crouchRight:[1,.075]
});
const wrap=x=>x-Math.floor(x);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=n=>n?.replace(/^civil_/,'');
const angular=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function civilCycle(name){return PHASE[key(name)]||null;}
export function civilTransferTime(oldName,oldTime,oldDuration,newName,newDuration){
 const a=civilCycle(oldName),b=civilCycle(newName);
 if(!a||!b||!(oldDuration>0)||!(newDuration>0))return 0;
 // Preserve common left/right phase as well as which of the two cycles
 // within a crouch take is playing.
 const gait=(oldTime/oldDuration-a[1])*a[0];
 return wrap(gait/b[0]+b[1])*newDuration;
}
export function createCivilTravelHeading(){
 let side=false,bias=0,frequency=0,running=false,opening=1,length=0;
 function step(dt,{x=0,z=0,speed=0,moving=false,crouched=false,sprint=false}){
  if(!moving||speed<.025||Math.hypot(x,z)<.025){
    side=false;running=false;bias+=clamp(angular(0,bias)*(-Math.expm1(-dt*10)),-3.6*dt,3.6*dt);
    return {name:crouched?'crouchIdle':'idle',bias,localX:x,localZ:z};
  }
  // Use measured velocity, not just the input button. A release must
  // not suddenly turn a still-fast run into an overcranked walk.
  running=crouched?false:running?speed>TROT.sort:(speed>TROT.entre||sprint&&speed>TROT.sort+.1);
  const family=crouched?'crouch':running?'run':'walk';
  // An unarmed civilian uses a sagittal stride when moving diagonally, with
  // a natural body turn toward the path. At a true strafe, retain the
  // authored side-step. Hysteresis eliminates the 45-degree clip flicker.
  const ax=Math.abs(x),az=Math.abs(z);
  side=side?ax>1.32*az:ax>1.72*az;
  const name=side?family+(x<0?'Left':'Right'):z>0?family+'Back':family==='crouch'?'crouchWalk':family;
  let aim=side?(x<0?Math.atan2(z,-x):Math.atan2(-z,x)):z>0?Math.atan2(x,z):Math.atan2(-x,-z);
  aim=clamp(aim,-Math.PI/3,Math.PI/3);
  // A measured heading may reverse instantly at a stick boundary; the body
  // must not. Limit visual turn rate independently of the camera.
  bias+=clamp(angular(aim,bias)*(-Math.expm1(-dt*12)),-4.5*dt,4.5*dt);
  return {name,bias,localX:x,localZ:z};
 }
 function rate(dt,speed,nominal,duration,cycles,{crouched=false,lateral=side?1:0,back=0}={}){
  const stride=Math.max(.15,nominal*duration/cycles),fit=strideFit(speed,stride,{crouched,running,lateral,back}),want=speed>0?clamp(speed/(stride*fit.facteur),.12,2.5):0;
  frequency+=(want-frequency)*(-Math.expm1(-dt*(speed>0?20:14)));
  opening+=((speed>0?fit.jambes:1)-opening)*(-Math.expm1(-dt*9));
  length=speed>0?stride*fit.facteur/2:0;
  return frequency;
 }
 function reset(){side=running=false;bias=frequency=length=0;opening=1;}
 // opening : ouverture des jambes à appliquer au corps ; stepLength : longueur réelle d'un pas, pour que le son tombe avec le pied.
 return {step,rate,reset,get opening(){return opening;},get stepLength(){return length;}};
}

// The camera/input root can turn in a single frame. Keep that responsive,
// but limit the visible body's yaw in world space, including across ±pi.
export function createCivilBodyYaw(){
 let worldYaw=null,last=null;
 function step(dt,{yaw=0,bias=0,position=null,active=true,moving=false}={}){
  const aim=yaw+bias,teleport=position&&last&&Math.hypot(position.x-last.x,position.z-last.z,(position.elevation||0)-last.y)>1.1;
  if(position){if(!last)last={x:0,z:0,y:0};last.x=position.x;last.z=position.z;last.y=position.elevation||0;}
  else last=null;
  if(worldYaw===null||!active||teleport)worldYaw=aim;
  else{
   const d=angular(aim,worldYaw),h=clamp(dt,0,.08),limit=(moving?6.2:4.2)*h;
   worldYaw+=clamp(d*(-Math.expm1(-h*17)),-limit,limit);
   if(Math.abs(angular(aim,worldYaw))<.0005)worldYaw=aim;
  }
  return angular(worldYaw,yaw);
 }
 function reset(){worldYaw=null;last=null;}
 return {step,reset};
}
// Crossfades interrupted by quick inputs must start at their PRESENT
// weights, not restart an already-fading clip at 100%. The sum stays one.
export function createCivilClipBlend(){
 let from=new Map(),target=null,elapsed=0,duration=.18;
 function start(weights,next,seconds){
  from=new Map([...weights].filter(([,w])=>w>1e-5));
  const sum=[...from.values()].reduce((a,b)=>a+b,0);
  if(sum>0)for(const [n,w]of from)from.set(n,w/sum);
  else from.set(next,1);
  if(!from.has(next))from.set(next,0);
  target=next;elapsed=0;duration=Math.max(.001,seconds);
  return sample(0);
 }
 function sample(dt){
  elapsed=Math.min(duration,elapsed+Math.max(0,dt));
  const p=elapsed/duration,e=p*p*(3-2*p),weights=new Map();
  for(const [name,w]of from)weights.set(name,w*(1-e)+(name===target?e:0));
  return {weights,done:p>=1};
 }
 function reset(){from.clear();target=null;elapsed=0;}
 return {start,sample,reset};
}
export function civilBlendDuration(a,b){
 return /^civil_crouch/.test(a)!==/^civil_crouch/.test(b)?.25:
 (/^civil_run/.test(a)!==/^civil_run/.test(b)?.22:.18);
}
