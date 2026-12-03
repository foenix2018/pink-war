// Plan original de Vesper, mètres, Y vertical. Le boulevard piéton reste
// continu, les services circulent par ses deux voies latérales.
const freeze=o=>Object.freeze(o);
export const VESPER_AVENUE=freeze({
 length:164,width:18,median:4.2,level:0,
 station:freeze({id:'Vesper Central',x:-9.75,z:-49,y:0}),
 screens:freeze([{id:'avenue',x:10.35,y:9.85,z:-53.4,w:9.1,h:4.3,yaw:-.23},
                  {id:'hopital',x:-17.9,y:6.25,z:-103,w:5.7,h:2.55,yaw:.33}].map(freeze)),
 tracks:freeze([{x:-6.05,from:38,to:-143},{x:6.05,from:-152,to:37}].map(freeze)),
 buildings:freeze([
  {x:-15.6,z:-1,w:13.6,d:16,h:20,style:'logements',facade:'calcaire'},
  {x:16.5,z:-8,w:15,d:22,h:26,style:'commerces',facade:'vitrage'},
  {x:-18.5,z:-28,w:18,d:21,h:23,style:'logements',facade:'canopée'},
  {x:17.2,z:-44,w:16.3,d:19,h:33,style:'bureaux',facade:'vitrage'},
  {x:-18.8,z:-67,w:17.5,d:21,h:38,style:'logements',facade:'calcaire'},
  {x:17.4,z:-76,w:16,d:23,h:43,style:'services',facade:'canopée'},
  {x:-20.4,z:-102,w:21,d:27,h:40,style:'soins',facade:'calcaire'},
  {x:18.3,z:-110,w:17,d:19,h:45,style:'bureaux',facade:'vitrage'},
  {x:-12.5,z:-133,w:13.5,d:12,h:46,style:'logements',facade:'canopée'},
  {x:21.3,z:-134,w:22,d:17,h:50,style:'bureaux',facade:'vitrage'}
 ].map(b=>freeze({...b,x:Math.sign(b.x)*Math.max(Math.abs(b.x)+2.8,b.w*.5+11.25)})))
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export const VESPER_SHOTS=freeze([
 {from:[-15.5,9.8,20.2],to:[-2.85,4.2,2.4],focus:[.8,6.6,-53],fov:64},
 {from:[-.4,2.1,-19],to:[1.2,2.2,-28],focus:[-3,4,-68],fov:59},
 {from:[1.8,4.02,-31],to:[1.8,4.02,-31],focus:[3.25,8.35,-58],fov:62},
 {from:[1.8,4.02,-31],to:[1.8,4.02,-31],focus:[3.25,8.35,-58],fov:62},
 {from:[-10.2,3.6,-77.7],to:[-11.4,3.05,-83.9],focus:[-15.5,5.75,-108],fov:52},
 {from:[2.1,1.8,-7.8],to:[-1.25,2.1,-13],focus:[.1,6.45,-67],fov:62}
].map(freeze));
export function vesperFrame(index,seconds,{reduced=false}={}){
 const i=clamp(index,0,5),t=clamp(seconds,0,12),k=reduced?0:smooth(0,7,t);
 const shot=VESPER_SHOTS[i],worldCut=i===2?smooth(1.7,6.3,t):i>=3?1:0;
 const line=(from,to)=>from.map((x,j)=>x+(to[j]-x)*k);
 return {eye:line(shot.from,shot.to),focus:shot.focus,fov:shot.fov,worldCut,
  daylight:i<2?1:i===2?1-.48*worldCut:i===5?.12:.29,
  transit:i<2?1:i===2?1-.82*worldCut:i===3?.16:0,
  message:i===3&&t>=.60,signal:i===4?smooth(4.4,6.0,t):0,
  district:[0,1,2,3].map(n=>1-worldCut*smooth(0,1,(n+1)*.27+(i>=3?.32:0)))};
}
