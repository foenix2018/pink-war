// SY-05: distance-driven analytical contact cycle. World-relative stance is
// linear, swing begins and ends with zero world velocity. The phase never
// restarts at a walk/run threshold. Steady travel is exactly cancelled by
// the stance foot's motion, while the hips and upper body move continuously.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const ease=t=>.5-.5*Math.cos(Math.PI*t);
const TAU=Math.PI*2;
export function createSY05Gait(){
 let phase=.08,speed=0,blend=0,heading=0,previousX=0,previousZ=0,hasPrevious=false,travel=0,initialized=false;
 const out={phase,blend,speed,run:0,bodyDrop:0,bob:0,roll:0,twist:0,lean:0,armSwing:0,contacts:2};
 const feet=[{x:0,z:0,lift:0,pitch:0,planted:true},{x:0,z:0,lift:0,pitch:0,planted:true}];
 function update(dt,c){
  const d=clamp(dt,0,.1),scale=c.frame?.scale||1,target=Math.max(0,c.speed||0)/scale;
  const motion=target>.055;let actual=0;
  if(c.frame&&hasPrevious){
   const dx=c.frame.x-previousX,dz=c.frame.z-previousZ;
   const len=Math.hypot(dx,dz)/scale;
   if(len<.65&&d>0)actual=len;
  }
  hasPrevious=!!c.frame;if(hasPrevious){previousX=c.frame.x;previousZ=c.frame.z;}
  if(!initialized){heading=c.strideAngle||0;initialized=true;}
  const headingDelta=Math.atan2(Math.sin((c.strideAngle||0)-heading),Math.cos((c.strideAngle||0)-heading));
  if(motion)heading+=headingDelta*(1-Math.exp(-d*10));
  speed+=(target-speed)*(1-Math.exp(-d*11));
  blend+=((motion?1:0)-blend)*(1-Math.exp(-d*(motion?7:10)));
  if(blend<.002&&!motion){blend=0;speed=0;}
  // Smooth change of duty factor and step length; no discontinuous clip switch.
  const run=smooth((speed-2.25)/1.15),length=(1.02+Math.min(speed,2.4)*.20)*(1-run)+1.88*run;
  const duty=.58-.13*run,span=length*duty;
  const dist=actual>0?actual:speed*d;
  phase=(phase+dist/Math.max(.5,length))%1;travel+=dist;
  const liftHeight=(.108+.09*run)*blend,cs=Math.cos(heading),sn=Math.sin(heading);
  let contacts=0;
  for(let i=0;i<2;i++){
   const p=(phase+i*.5)%1,foot=feet[i];let z,lift=0,pitch=0,planted=p<duty;
   if(planted)z=-span*.5+length*p;
   else{
    const u=(p-duty)/(1-duty),s=Math.sin(Math.PI*u);
    // Stance derivative = stride length at both ends of swing; only the
    // world-space placement term accelerates and decelerates the moving foot.
    z=span*.5+length*(1-duty)*u-length*ease(u);
    lift=liftHeight*s*s;pitch=.12*blend*Math.sin(TAU*u)*s*s;
   }
   z*=blend;
   foot.x=-z*sn;foot.z=z*cs;foot.lift=lift;foot.pitch=pitch;foot.planted=c.grounded!==false&&(blend<.08||planted);
   if(foot.planted)contacts++;
  }
  out.phase=phase;out.blend=blend;out.speed=speed;out.run=run;out.bodyDrop=blend*(.082+.052*run);out.bob=Math.cos(TAU*2*phase)*.008*blend;out.roll=Math.sin(TAU*phase)*.026*blend;out.twist=Math.sin(TAU*phase)*.032*blend;out.lean=blend*(.035+.13*run);out.armSwing=Math.sin(TAU*phase)*blend;out.contacts=contacts;out.feet=feet;out.travel=travel;
  return out;
 }
 return {update,state:out};
}
