export const GARDEN_REUNION=Object.freeze({x:0,y:34,z:-20,archHalfWidth:8.4,archSpring:2.48,archRise:6.16,bays:Object.freeze([-30.0,-25.15,-20.3,-15.45,-10.60]),impact:{x:6.38,z:-23.92,y:34}});
export const REUNION_DURATION=22.4;
export const REUNION_IMPACT=18.9;
export const SPHERE_EXCHANGE_DURATION=12.4;
export const SPHERE_ECHO_AT=4.8;
export const REUNION_DIALOGUE=Object.freeze([
 {at:4.7,until:7.7,who:'GHJU',text:'LYLU. Ton accès était libre ?'},
 {at:8.4,until:12.15,who:'LYLU',text:'Deux gardes de moins. Et le tien ?'},
 {at:13.05,until:17.65,who:'GHJU',text:'Pareil. On sort les gens d’ici.'}
]);
export const SPHERE_DIALOGUE=Object.freeze([
 {at:.4,until:2.55,who:'CAR-14',text:'Signal rose en vue. CAR-14, en position.'},
 {at:2.65,until:4.65,who:'GAB-1',text:'GAB-1, en position. Verrière sûre.'},
 {at:6.25,until:9.1,who:'CAR-14',text:'Tu m’as encore retrouvée.'},
 {at:9.35,until:12.0,who:'GAB-1',text:'Comme toujours.'}
]);
const lim=v=>Math.max(0,Math.min(1,v));
export function ease(a,b,t){const p=lim((t-a)/(b-a));return p*p*(3-2*p);}
export function reunionArch(phase,z){
 const g=GARDEN_REUNION;
 return [Math.sin(phase)*g.archHalfWidth,g.y+g.archSpring+Math.cos(phase)*g.archRise,z];
}
export const REUNION_FEET=Object.freeze(GARDEN_REUNION.bays.flatMap((z,i)=>[-1,1].map(s=>Object.freeze({id:'m09-verriere-'+i+'-'+s,kind:'pilier de la verrière',x:s*8.46,z,y:34,hx:.50,hz:.50,height:3.0,navPad:.08}))));
export function reunionAt(t,broken=false){
 const active=t>=0&&t<REUNION_DURATION,after=t-REUNION_IMPACT;
 return {active,phase:!active?(broken?'combat':'attente'):t<9?'reconnaissance':t<REUNION_IMPACT?'fratrie':'impact',age:Math.max(0,after),
  broken:broken||(active&&after>=0),glass:active&&after>=0&&after<3.51,line:REUNION_DIALOGUE.find(o=>t>=o.at&&t<o.until)??null,
  contact:active?ease(7.7,12.4,t)*(1-ease(16.9,19.5,t)):0,
  pulse:active?Math.sin(Math.PI*ease(13,17.4,t))*.45:0};
}
const shots=[
 {t:0,eye:[-2.85,36.1,-13.7],look:[0,36.1,-21.0],fov:64},
 {t:7.4,eye:[-2.78,35.68,-17.85],look:[-.28,35.48,-21.78],fov:49},
 {t:15.5,eye:[-.25,35.76,-18.76],look:[.01,35.48,-21.63],fov:47},
 {t:18.85,eye:[-.92,36.02,-20.4],look:[4.25,35.62,-23.3],fov:65},
 {t:22.4,eye:[-2.25,36.2,-19.65],look:[6.38,35.7,-23.92],fov:70}
];
export function reunionCamera(t,reduce=false){
 const next=shots.findIndex(s=>s.t>t),i=next<0?shots.length-2:Math.max(next-1,0),a=shots[i],b=shots[i+1];
 if(reduce){const still=t>=REUNION_IMPACT?shots[3]:shots[1];return {eye:still.eye,look:still.look,fov:still.fov};}
 const k=ease(a.t,b.t,t),mix=(u,v)=>u+(v-u)*k;
 return {eye:a.eye.map((x,j)=>mix(x,b.eye[j])),look:a.look.map((x,j)=>mix(x,b.look[j])),fov:mix(a.fov,b.fov)};
}
export const REUNION_RETURN=Object.freeze({x:-2.75,z:-18.64,y:34,yaw:-1.015});
export const BREACH_BAY=1;
export const REUNION_MARKS=Object.freeze({ghju:Object.freeze({x:-.54,z:-21.74}),lylu:Object.freeze({x:.56,z:-21.69})});
export function reunionWalls(broken=false){
 const g=GARDEN_REUNION, out=[...REUNION_FEET];
 for(const side of [-1,1]) for(const z of [-28.5,-21,-13.1])out.push({id:'m09-bac-'+side+'-'+z,kind:'bac de culture',x:side*9.85,z,y:34,hx:.50,hz:1.08,height:.83,navPad:.02});
 for(const [x,z] of [[-5.8,-28.3],[-5.8,-21.5],[-5.8,-14.5],[5.8,-29],[5.8,-14.5]])out.push({id:'m09-treillis-'+x+'-'+z,kind:'bac intérieur',x,z,y:34,hx:.50,hz:.85,height:.76,navPad:.02});
 for(const sign of [-1,1]) for(let i=0;i<g.bays.length-1;i++){
  const z=(g.bays[i]+g.bays[i+1])/2;
  for(const [dy,height] of sign===1&&i===BREACH_BAY&&broken?[[0,.30]]:[[0,2.50]]){
   out.push({id:'m09-verriere-vitre-'+sign+'-'+i,kind:'façade verrière',x:sign*8.4,z,y:34+dy,hx:.12,hz:2.33,height,navPad:.02});
  }
 }
 return out;
}
