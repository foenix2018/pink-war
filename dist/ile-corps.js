// Attitude du corps pendant le largage (chapitre 19) : tangage, roulis et mélange des poses de hero-freefall-pose.js. Module pur.
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lisse=(a,b,x)=>{const t=borne((x-a)/(b-a));return t*t*(3-2*t);};
export const RECEPTION=Object.freeze({tenue:.55,lever:.75});
export function creerCorps(){
 const c={pitch:0,roll:0,vp:0,vr:0,w:0,vent:0,temps:0,virage:0,poids:{},sol:false,reste:0};
 const ressort=(x,v,but,om,z,dt)=>{v+=(om*om*(but-x)-2*z*om*v)*dt;return [x+v*dt,v];};
 function pas(dt,{phase,t,hauteur,vy,mx,mz,bouge}){
  c.temps+=dt;let but,tang=0,roul=0,om=4.2,z=.8,k=5;
  if(phase==='drone'){but={suspendu:1};tang=-.10;}
  else if(phase==='chute'){
   const d=1-lisse(.5,1.35,t),a=borne(-mz)*.8*(1-d);but={plongeon:d,plat:(1-d)*(1-a),delta:(1-d)*a};
   tang=-1.44-.34*d+.16*mz*(1-d);roul=-.55*mx;om=d>.5?4.6:3.4;k=d>.5?8:4.5;
  }else if(phase==='detection'||phase==='reacteurs'){
   // Les jambes passent dessous, le corps bascule un peu en arrière sous le freinage, puis se redresse.
   const a=lisse(22,7,hauteur);but={retabli:1-a,approche:a};tang=.30*(1-a);roul=-.12*mx;om=6.2;z=.66;k=7.5;
  }else{but={reception:1};om=9;z=1;k=17;}
  [c.pitch,c.vp]=ressort(c.pitch,c.vp,tang,om,z,dt);[c.roll,c.vr]=ressort(c.roll,c.vr,roul,phase==='pose'?9:3.6,.85,dt);
  const m=1-Math.exp(-dt*k);for(const n of new Set([...Object.keys(c.poids),...Object.keys(but)])){const p=(c.poids[n]||0)+((but[n]||0)-(c.poids[n]||0))*m;if(p<.002&&!but[n])delete c.poids[n];else c.poids[n]=p;}
  c.virage+=((phase==='chute'?mx:0)-c.virage)*(1-Math.exp(-dt*4));c.vent+=((phase==='pose'?0:borne(-vy/55)*(phase==='reacteurs'?.55:1)+(phase==='drone'?.12:0))-c.vent)*(1-Math.exp(-dt*5));
  if(phase==='pose'){c.sol=true;c.reste+=dt*(bouge&&c.reste>.18?2.6:1);c.w=1-lisse(RECEPTION.tenue,RECEPTION.tenue+RECEPTION.lever,c.reste);}
  else{c.sol=false;c.reste=0;c.w=1;}
 }
 c.avancer=(dt,e)=>{for(let r=Math.min(dt,.25);r>1e-6;r-=1/120)pas(Math.min(r,1/120),{mx:0,mz:0,vy:0,hauteur:99,t:0,bouge:false,...e});return c;};
 return c;
}
/** Arrivée de Cara / Gaby : absente pendant le vol, elle descend ensuite et se cale à sa place. Renvoie l'écart {x,y,z}, ou null si absente. */
export const ARRIVEE=Object.freeze({attente:1.5,duree:2.8,haut:30,recul:9});
export function ecartArrivee(depuis,cap=0,A=ARRIVEE){
 if(!(depuis>=A.attente))return null;const u=borne((depuis-A.attente)/A.duree),r=(1-u)**3;
 return {x:Math.sin(cap)*A.recul*r,y:A.haut*r,z:Math.cos(cap)*A.recul*r};
}
