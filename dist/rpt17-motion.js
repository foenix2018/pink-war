export const RPT17_DEPTH_SCALE=1.105,RPT17_STANCE=.64;
// Visible central pupil in the RPT-17 Blender bind pose.
export const RPT17_EYE=Object.freeze({x:0,y:.745,z:-.840});
export const RPT17_REST_BOB=.049;
export const RPT17_EMITTER=Object.freeze({x:0,y:RPT17_EYE.y-RPT17_REST_BOB,z:RPT17_EYE.z,minPitch:-.20,maxPitch:.39});
export function rpt17MuzzleLocal(){
 const {x,y,z}=RPT17_EMITTER;return {x,y,z};
}

// Alternating three-foot sets. The forelegs feel forward, the rear set
// pushes wider, and the feet open outward only during the return arc.
export function rpt17FootStep(phase,amplitude,side,row,out){
 const cycle=phase/(Math.PI*2)+((row+(side>0?1:0))%2)*.5+(row-1)*.025;
 const u=cycle-Math.floor(cycle),stance=RPT17_STANCE;
 let k,lift,arc=0;
 if(u<stance){k=1-2*u/stance;lift=0;}
 else {
  const x=(u-stance)/(1-stance),t=x*x*(3-2*x);
  k=-1+2*t-2*(1-stance)/stance*(2*x*x*x-3*x*x+x);
  arc=Math.sin(Math.PI*x)**2;
  lift=arc*((row===2?.114:row===1?.100:.108)+.034*amplitude);
 }
 out[0]=k;out[1]=lift*amplitude;out[2]=lift*amplitude<=.0001;out[3]=arc*amplitude;return out;
}
