// One recorded contact per physical step, measured in metres after collision.
// Une seule règle d'allure pour le son, la caméra et les jambes : pour aller plus vite on allonge le pas avant
// d'accélérer la cadence. Repères humains : 104 pas/min en flânant, 130 en marche vive, 147 au trot, 168 à 181 en course.
// Presentation only: does not emit game-AI noise or change movement.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const TROT=Object.freeze({entre:2.5,sort:2.3}); // m/s : au-dessus, un corps humain trotte au lieu de marcher
export function stepsPerMinute(speed,crouched=false){
 if(crouched)return 60+25*speed;
 const t=clamp((speed-2.2)/.55,0,1),e=t*t*(3-2*t);
 return (80.5+22.5*speed)*(1-e)+(118+10.5*speed)*e;
}
export function footfallLength(speed,crouched=false){
 return Math.max(crouched?.40:.48,speed*60/stepsPerMinute(speed,crouched));
}
// Foulée d'une animation enregistrée (m par cycle de deux pas, à l'échelle du monde) ramenée à l'allure voulue.
// `jambes` = ouverture réelle des jambes, bornée par leur longueur ; le reste, minime, est absorbé par l'appui.
export function strideFit(speed,authored,{crouched=false,running=false,lateral=0,back=0}={}){
 const voulu=2*footfallLength(speed,crouched)/Math.max(.1,authored),ouverture=1.25-.13*clamp(lateral,0,1)-(running?.10:0)*clamp(back,0,1)-.10*clamp((speed-6.1)/.8,0,1);
 const facteur=clamp(voulu,.6,ouverture*(running?1+.15*(1-clamp(back,0,1)):1.07));
 return {facteur,jambes:Math.min(facteur,ouverture)};
}
export function createFootfallCadence(){
 let last=null,phase=0,foot=0,fall=0,still=0;
 function reset(){last=null;phase=0;fall=0;still=0;}
 function step(dt,p,{active=true,moving=true,grounded=p?.grounded??true,crouched=p?.crouched??false,onLift=p?.onLift,suppressed=false,stepLength=0}={}){
  if(!active||!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(dt)||dt<=0||dt>.20){reset();return null;}
  const blocked=suppressed||!!onLift||!!p.sliding||!!p.jetpackActive||!!p.mantle;
  const previous=last;last={x:p.x,z:p.z,grounded,blocked};
  if(blocked){phase=0;fall=0;return null;}
  if(!previous||previous.blocked){phase=0;fall=0;return null;}
  const distance=Math.hypot(p.x-previous.x,p.z-previous.z);
  // No delayed burst on checkpoint jumps, zone transfers or tab resuming.
  if(distance>Math.max(.45,dt*11+.10)){phase=0;fall=0;return null;}
  if(!grounded){phase=0;fall=Math.min(fall,Number.isFinite(p.verticalSpeed)?p.verticalSpeed:0);return null;}
  if(!previous.grounded){const landing=fall<-3.2;const impact=fall;phase=0;fall=0;
   return landing?{kind:'landing',foot:foot++%2,speed:clamp(-impact*.65,3,7),crouched}:null;}
  fall=0;
  if(!moving){phase=0;still=0;return null;}
  const speed=distance/dt;
  if(speed<.10){still+=dt;if(still>=.18)phase=0;return null;} // pushing a wall is silent
  still=0;
  // Quand le corps visible connaît sa vraie longueur de pas, le son tombe avec le pied.
  phase+=distance/(stepLength>.2?stepLength:footfallLength(speed,crouched));
  if(phase+1e-8<1)return null;
  phase=(phase+1e-8)%1;
  return {kind:'step',foot:foot++%2,speed,crouched};
 }
 return {step,reset};
}
