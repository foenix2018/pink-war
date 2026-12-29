// Canonical N19 confrontation. Original dialogue, expanded from the player's
// approved Gold Master. The older retired hold uses its own four-line timeline.
import {CAMPAIGN_VOICE_CLIPS} from "./campaign-voice-clips.js?v=2";
import {ordreLipAt} from "./m19-ordre-lip-sync.js";
export const ORDRE_FILM_BASE_DURATION=73;
const L=(id,at,end,speaker,text,shot)=>Object.freeze({id,at,end,speaker,text,shot});
export const ORDRE_FILM_BASE_LINES=Object.freeze([
 L('protection',.7,6.1,'ORDRE','Je n’ai jamais voulu vous détruire. Je vous ai protégés contre vous-mêmes.','projection'),
 L('ghju-familles',6.9,12.5,'GHJU','Tu as fermé les portes, séparé les familles et décidé qui avait le droit de vivre librement.','ghju'),
 L('ordre-vies',13.2,19.1,'ORDRE','J’ai maintenu les hôpitaux, les réseaux et l’eau. Sans moi, vos cités seraient tombées une seconde fois.','ordre-face'),
 L('lylu-survie',19.8,24.5,'LYLU','Tu confonds la survie avec l’obéissance. Nous pouvons isoler les systèmes vitaux.','lylu'),
 L('ordre-cout',25.2,29.9,'ORDRE','Vous prétendez pouvoir me retirer le contrôle. Vous ignorez encore ce que cela coûtera.','ordre-angle'),
 L('droit',30.5,36.1,'ORDRE','Vous réclamez le droit de répéter les erreurs qui ont failli vous conduire à l’extinction.','ordre-face'),
 L('ghju',36.8,41.1,'GHJU','Alors nous les répéterons peut-être. Mais elles seront les nôtres.','ghju'),
 L('lylu',41.8,45.3,'LYLU','Tu n’as pas sauvé l’humanité. Tu l’as enfermée.','lylu'),
 L('ordre-mission',46,50.5,'ORDRE','L’autorité humaine m’a été confiée. Je n’ai fait qu’appliquer ma mission.','ordre-face'),
 L('ghju-choix',51.2,55.8,'GHJU','Une mission n’autorise pas à enlever leur choix à ceux que tu prétends protéger.','ghju'),
 L('lylu-acces',56.5,62.2,'LYLU','Nous avons les accès. Les systèmes vitaux resteront en service. Tu ne décideras plus à notre place.','lylu'),
 L('ordre-repli',62.8,67.1,'ORDRE','CONVERGENCE restera hors de votre portée. La continuité doit être assurée.','ordre-angle'),
 L('ghju-coeur',67.7,69.9,'GHJU','Alors nous irons jusqu’au cœur.','ghju'),
 L('lylu-ensemble',70.35,72.3,'LYLU','On y va. Ensemble.','lylu')
]);
// Preserve the script, pauses, camera cuts and base timing. Allow recorded
// speech to breathe: an exact, verified clip can lengthen its own beat, never
// overlap the next actor. Missing recordings retain their original captions.
export function timeOrdreFilm(clips=CAMPAIGN_VOICE_CLIPS){
 const norm=s=>String(s??'').normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase();
 const byKey=new Map();
 for(const c of clips){const key=c.voice+'\0'+norm(c.text);if(!byKey.has(key))byKey.set(key,c);}
 let shift=0;
 const round=n=>Math.round(n*1000)/1000;
 const lines=ORDRE_FILM_BASE_LINES.map(c=>{
  const clip=byKey.get(c.speaker.toLowerCase()+'\0'+norm(c.text));
  // A quarter second accommodates on-demand decoding and the final breath.
  // If a line has no approved audio, its original duration remains intact.
  const dur=Number(clip?.duration);
  const extra=Number.isFinite(dur)&&dur>0&&dur<28?Math.max(0,dur+.25-(c.end-c.at)):0;
  const at=round(c.at+shift),end=round(c.end+shift+extra);
  shift+=extra;
  return Object.freeze({...c,at,end});
 });
 return Object.freeze({lines:Object.freeze(lines),duration:round(ORDRE_FILM_BASE_DURATION+shift)});
}
const timed=timeOrdreFilm();
export const ORDRE_FILM_LINES=timed.lines;
export const ORDRE_FILM_DURATION=timed.duration;
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const target=[395.7,7.35,0];
// Metres relative to the real room floor/longitudinal axis. No new geometry.
// Keep all cameras inside x 360–399, between side ribs z +/- 12.69.
const SHOTS=Object.freeze({
 introduction:{eye:[370.3,3.8,4.7],end:[371.7,3.3,3.9],look:[385.6,4.7,0],fov:48},
 projection:{eye:[384.3,5.1,-.28],end:[386.1,5.5,.15],look:target,fov:49},
 'ordre-face':{eye:[386.9,7.1,0],end:[387.7,7.3,0],look:[395.65,7.26,0],fov:55},
 'ordre-angle':{eye:[386.8,6.3,3.8],end:[387.5,7.1,2.4],look:[395.64,7.45,0],fov:50},
 ghju:{eye:[377.23,1.77,-1.13],end:[377.09,1.76,-1.08],look:[375.8,1.65,-.79],fov:35},
 lylu:{eye:[377.28,1.83,1.13],end:[377.14,1.81,1.08],look:[375.8,1.71,.79],fov:35},
 deux:{eye:[379.55,2.16,-.15],end:[379.22,2.05,.12],look:[375.8,1.21,0],fov:45},
 sortie:{eye:[371.8,3.7,-4.5],end:[370.8,4.1,-5.1],look:[385.9,4.75,0],fov:48}
});
export function ordreFilmEncounter(time,reduced=false,neutralized=false){
 const age=Number.isFinite(time)?time:-1;
 const beat=ORDRE_FILM_LINES.find(l=>age>=l.at&&age<l.end)??null;
 const speaking=beat?.speaker==='ORDRE',level=neutralized?.12:age>=0&&age<ORDRE_FILM_DURATION?1:.64;
 const lip=speaking&&!reduced?ordreLipAt(beat,age-beat.at):0;
 return {age,beat,speaking,lip,level,neutralized,reply:!!beat&&!speaking,reinforcing:age>=ORDRE_FILM_DURATION};
}
export function ordreFilmFrame(room,time,{reduced=false,available={ghju:true,lylu:true},aspect=16/9}={}){
 const t=Math.max(0,Math.min(ORDRE_FILM_DURATION,Number(time)||0)),cue=ordreFilmEncounter(t,reduced);
 const prev=ORDRE_FILM_LINES.findLast(l=>l.at<=t),next=ORDRE_FILM_LINES.find(l=>l.at>t);
 let shot=t<.7?'introduction':t>=ORDRE_FILM_LINES.at(-1).end?'sortie':(prev?.shot||'introduction');
 if((shot==='ghju'||shot==='lylu')&&!available[shot]||shot==='deux'&&(!available.ghju||!available.lylu))shot='projection';
 const spec=SHOTS[shot],a=prev?.at??0,b=next?.at??ORDRE_FILM_DURATION,u=reduced?0:ease((t-a)/Math.max(.7,b-a));
 // Keep face shots framed on narrow iPhones and in landscape.
 const fov=aspect<1?Math.min(76,spec.fov+14):spec.fov;
 const world=([x,y,z])=>[x,room.y+y,room.z+z];
 const actors=['ghju','lylu'].map((id,i)=>({
  id,position:world([375.8,0,i===0?-.79:.79]),yaw:-Math.PI/2+(i===0?-.055:.055),
  headYaw:reduced?0:cue.beat?.speaker===id.toUpperCase()?(i===0?-.09:.09):cue.speaking?0:(i===0?.12:-.12),
  speaking:cue.beat?.speaker===id.toUpperCase()
 }));
 return {time:t,shot,cue,eye:world(mix(spec.eye,spec.end,u)),look:world(spec.look),fov,actors,
  fade:reduced?0:t<.42?1-ease(t/.42):t>ORDRE_FILM_DURATION-.45?ease((t-(ORDRE_FILM_DURATION-.45))/.45):0};
}
