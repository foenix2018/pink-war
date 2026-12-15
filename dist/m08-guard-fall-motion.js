const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function guardEase(a,b,x){
 const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);
}
const blendAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
export function hitCaptureWeight(age,zone){
 const blend=guardEase(0,.047,age)*(1-guardEase(.21,.41,age));
 return blend*(zone==='jambes'?.49:zone==='haut'?.95:.85);
}
export function fallMotion(f,p,time){
 const t=clamp(time,0,1),k=f.kind==='genoux',side=f.kind==='flanc',small=f.kind==='accroupi';
 const e=(a,b)=>guardEase(a,b,t);
 const fold=e(.11,k?.37:.36),land=e(k?.34:.27,k?.87:.84),settle=e(.78,1);
 const drop=(k?.49:side?.32:.26)*fold*(1-land);
 const roll=small?.28*land:(Math.PI/2-.022)*land;
 const face=blendAngle(p.yaw,Math.atan2(-f.dx,-f.dz),e(.16,.76));
 const curl=side?(f.twist>0?1:-1)*1.20:(k?(f.twist>0?1:-1)*.92:(f.twist||0)*1.30);
 const y=small?p.y-.50*fold:p.y+.175*land-drop;
 const slide=e(.24,.95),x=mix(p.x,f.x,slide),z=mix(p.z,f.z,slide);
 return {x,y,z,roll,face,twist:small?0:curl*e(.35,.91),fold,land,settle,
  hands:[e(.21,.70),e(.28,.87)],feet:[e(k?.40:.33,.87),e(k?.51:.45,.94)],
  release:e(.13,.74),headTurn:(side?.26:.15)*e(.44,.90),small};
}
export function settlingContacts(f,p,j){
 const s=j===0?-1:1,L=f.span,side=f.kind!=='bascule',upper=(f.twist||0)*s>=0;
 // Distinct near-side shoulder/arm, open far elbow, and a leg that
 // flexes more than the other instead of lying in the bind pose.
 const lim=p.id.startsWith('vigie')?.18:.31;
 const x=(s*Math.min(lim,side?(upper?.21:.28):(j===0?.34:.24)));
 const y=side?(upper?.20:.126):j===0?.131:.146;
 return {
  hand:[L*(side?(upper?.67:.85):(j===0?.91:.68)),x,y],
  elbow:[L*(j===0?.56:.71),s*(lim+.045),y+.070],
  foot:[L*(side?(upper?.184:.062):(j===0?.125:.02)),s*(side?.09:j===0?.115:.145),side?(upper?.13:.079):.083],
  knee:[L*(side?(upper?.47:.36):(j===0?.43:.34)),s*(side?.15:j===0?.15:.12),side?(upper?.25:.12):(j===0?.20:.105)]
 };
}
