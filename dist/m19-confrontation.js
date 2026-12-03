export const ORDRE_LINES=Object.freeze([
 {at:.55,end:5.20,id:'protection',speaker:'ORDRE',text:'Je n’ai jamais voulu vous détruire. Je vous ai protégés contre vous-mêmes.'},
 {at:5.45,end:11.05,id:'droit',speaker:'ORDRE',text:'Vous réclamez le droit de répéter les erreurs qui ont failli vous conduire à l’extinction.'},
 {at:11.40,end:15.10,id:'ghju',speaker:'GHJU',text:'Alors nous les répéterons peut-être. Mais elles seront les nôtres.'},
 {at:15.4,end:19.2,id:'lylu',speaker:'LYLU',text:'Tu n’as pas sauvé l’humanité. Tu l’as enfermée.'}
].map(Object.freeze));
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export function ordreEncounter(hold,reduced=false,neutralized=false){
 const age=hold?.name==='arena'?Math.max(0,hold.total-hold.remaining):-1;
 const beat=ORDRE_LINES.find(l=>age>=l.at&&age<l.end)??null;
 const speaking=beat?.speaker==='ORDRE',level=neutralized?.12:age>=0&&age<19.2?1:.64;
 const lip=speaking&&!reduced
  ?ease((age-beat.at)/.12)*ease((beat.end-age)/.18)*(.19+.81*Math.abs(Math.sin(age*12.7)))*(.62+.38*Math.abs(Math.sin(age*5.16)))
  :0;
 return {age,beat,speaking,lip,level,neutralized,reply:age>=11.4&&age<19.2,reinforcing:age>=20};
}
export const ORDRE_CORE_TOWERS=Object.freeze([
 {id:'ord-centre-a',x:100.3,y:12,z:-96.8,tint:0xe75d75},
 {id:'ord-centre-b',x:111.05,y:12,z:-96.8,tint:0x7ab5e8},
 {id:'ord-reserve-a',x:96.6,y:12,z:-95.45,tint:0x84a8c9},
 {id:'ord-reserve-b',x:114.6,y:12,z:-93.9,tint:0xee7455}
].map(Object.freeze));
export function ordreCoreCollisions(){
 return ORDRE_CORE_TOWERS.map((p,i)=>({kind:'tour de calcul ORDRE',x:p.x,z:p.z,y:p.y,hx:i<2?1.19:.90,hz:i<2?1.1:.88,height:i<2?7.3:5.8,navPad:.08}));
}
