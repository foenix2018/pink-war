// Pied uniquement : règles de déplacement de la campagne, collisions de la carte Shaheen.
import {PLAYER_SPEEDS,playerTravelSpeed,travelScale,inertialMove,touchAnalogSprint,JUMP_RULES} from './locomotion.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function resetShaheenWalk(p){Object.assign(p,{vx:0,vz:0,vy:0,grounded:true,crouched:false,sprint:false,walkVelocity:{x:0,z:0}});}
export function stepShaheenWalk(p,dt,input,terrain,libre){
 const {x=0,z=0}=input,mag=Math.max(1,Math.hypot(x,z)),touch=!!input.touchMoving,pad=!!input.gamepadMoving&&!touch;
 if(input.crouchToggle&&p.grounded)p.crouched=!p.crouched;
 const sprint=!p.crouched&&(!!input.sprint||touch&&touchAnalogSprint(x,z));
 const speed=playerTravelSpeed({crouched:!!p.crouched,sprint,runBlend:pad?input.gamepadRunBlend:0}),scale=travelScale({touch,gamepad:pad});
 const side=clamp(x/mag*PLAYER_SPEEDS.side*speed,-PLAYER_SPEEDS.strafeMax,PLAYER_SPEEDS.strafeMax),fwd=z/mag*speed*(z<0?PLAYER_SPEEDS.back:1),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const motion=p.walkVelocity??={x:0,z:0};p.grounded=p.grounded!==false;
 if(input.jump&&!p.crouched&&p.grounded){p.grounded=false;p.vy=JUMP_RULES.ground;}
 p.sprint=sprint;const ox=p.x,oz=p.z;
 for(let remain=Math.max(0,Math.min(dt,.1));remain>1e-6;){
  const k=Math.min(.012,remain);remain-=k;
  const d=inertialMove(motion,(c*side-s*fwd)*scale,(-s*side-c*fwd)*scale,k,{grounded:p.grounded,crouched:p.crouched});
  const move=(a,b)=>{if(!libre({x:a,z:b}))return false;const h=terrain.solRoulant(a,b),old=terrain.solRoulant(p.x,p.z);if(!Number.isFinite(h)||h>(p.grounded?old+.48:p.y+.15))return false;p.x=a;p.z=b;return true;};
  if(!move(p.x+d.x,p.z+d.z)){if(!move(p.x+d.x,p.z))motion.x=0;if(!move(p.x,p.z+d.z))motion.z=0;}
  const ground=terrain.solRoulant(p.x,p.z);if(!Number.isFinite(ground))continue;
  if(p.grounded&&p.y-ground>.48){p.grounded=false;p.vy=0;}
  if(p.grounded){p.y=ground;p.vy=0;}else{p.vy=Math.max(-18,(p.vy||0)-18*k);p.y+=p.vy*k;if(p.y<=ground){p.y=ground;p.grounded=true;p.vy=0;}}
 }
 p.vx=(p.x-ox)/Math.max(dt,.001);p.vz=(p.z-oz)/Math.max(dt,.001);
}
