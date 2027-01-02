// R&D de la Zone B : postures sur les véritables paillasses, avec les
// avatars Rocketbox skinnés et le repos / les boucles Mixamo déjà retargetés
// sous Blender dans human-clips.glb. Les gestes de métier, contacts IK et
// l'articulation de mâchoire ci-dessous sont une couche de présentation native,
// pas des clips Mixamo nouvellement téléchargés.
import {rdLabPoint,rdLocal,rdPoint,RD_STAFF} from './aegis-rd-layout.js?v=nano-techniciens-1';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const nano='rd-research-nano',armor='rd-research-armor';
export const RD_WORK_POSTS=Object.freeze({
 [nano]:Object.freeze({x:-5.3,labZ:34.84,label:'R&D · Technicienne nano',type:'synthèse'}),
 [armor]:Object.freeze({x:3.55,labZ:34.84,label:'R&D · Technicien distribution',type:'contrôle'})
});
// Tous les poignets se posent sur les bords réellement mesurés du GLB
// aile-rd : dessus métallique à y=0.9925, à z labo 35.22–35.25 ; évite écran,
// éclairage suspendu et volume des cuves. Un poignet est décalé de 3.5 cm.
export function rdWorkSurface(id,side){const p=RD_WORK_POSTS[id];return p?rdLabPoint(p.x+(side<0?.21:-.21),35.205,1.0275):null;}
export function rdStaffVisible(p){if(!p)return true;const l=rdLocal(p.x,p.z);return l.z>=18&&l.z<=61&&l.x>=-15.2&&l.x<=32.5&&Math.abs((p.elevation??p.y??0)+4.6)<4;}
export function rdStaffZone(p){if(!p)return false;const l=rdLocal(p.x,p.z);return ((l.x>=15.5&&l.x<=32.5&&l.z>=34.2&&l.z<=59.0)||(l.x>=3.40&&l.x<=14.50&&l.z>=22.4&&l.z<=45.6))&&Math.abs((p.elevation??p.y??0)+4.6)<1.9;}
export const RD_WORK_EXCHANGES=Object.freeze([
 Object.freeze([{who:nano,text:'Réservoir N-03 stable. Je relève le stock.',start:3,end:6.4},{who:armor,text:'Reçu. Je vérifie les blocs en magasin.',start:7.3,end:10.8}].map(Object.freeze)),
 Object.freeze([{who:armor,text:'Le réseau des trois zones est stable.',start:3,end:6.0},{who:nano,text:'Parfait. Je surveille le prochain cycle.',start:7.0,end:10.3}].map(Object.freeze)),
 Object.freeze([{who:nano,text:'Le convoyeur des déchets est dégagé.',start:3,end:6.5},{who:armor,text:'Bien reçu. Contrôle de la distribution en cours.',start:7.5,end:11.0}].map(Object.freeze)),
]);
// Échange au pupitre intercom : deux collègues à distance, pas de conversation
// prétendument face à face à neuf mètres. Sous-titres réels, une seule réplique
// par tour, aucune génération audio ou équivalence phonétique revendiquée.
export function rdSpeechCue(t,player){if(!rdStaffZone(player))return null;const turn=Math.floor(Math.max(0,t)/36),u=Math.max(0,t)-turn*36;const lines=RD_WORK_EXCHANGES[turn%RD_WORK_EXCHANGES.length],line=lines.find(q=>q.start<=u&&u<q.end);if(!line)return null;const p=RD_STAFF.find(s=>s.id===line.who);if(!p||Math.hypot(player.x-p.x,player.z-p.z)>8.5)return null;return {...line,key:turn+'|'+line.who,label:RD_WORK_POSTS[line.who].label,elapsed:u-line.start,duration:line.end-line.start,remaining:line.end-u};}
// Envelope syllabique qui suit le contenu et la durée du sous-titre (silence
// entre mots, fermeture au début/à la fin), pas un lip-sync audio phonétique.
export function rdJawForCue(cue){if(!cue||cue.elapsed<=0||cue.elapsed>=cue.duration)return 0;const letters=cue.text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'');const n=letters.length||1,q=(cue.elapsed/cue.duration)*n,i=Math.min(n-1,Math.floor(q)),local=q-i,letter=letters[i];if(letter===' ')return 0;const vowel='aeiouy'.includes(letter);return -(vowel?.116:.034)*Math.sin(Math.PI*local)*ease(0,.15,cue.elapsed)*(1-ease(cue.duration-.15,cue.duration,cue.elapsed));}
function envelope(t,offset,cycle=11.6){const u=((t+offset)%cycle+cycle)%cycle;return ease(.8,2.1,u)*(1-ease(5.5,6.8,u));}
export function rdWorkCue(person,t,player,reduced=false){const post=RD_WORK_POSTS[person.id];if(!post)return null;const speech=rdSpeechCue(t,player),talk=speech?.who===person.id,listen=!!speech&&!talk,phase=person.id===nano?1.27:5.52,work=reduced?.28:envelope(t,phase),tap=reduced?0:work*Math.pow(Math.max(0,Math.sin(t*7.2+phase)),6),check=reduced?0:Math.pow(Math.max(0,Math.sin(t*.53+phase)),4),nod=listen?Math.pow(Math.max(0,Math.sin(speech.elapsed*2.9)),6):0;
 const local=rdLocal(person.x,person.z);if(local.x>=17){
  const active=!reduced&&Math.max(0,Math.sin(t*.57+phase))**3;
  const activity={standingContact:false,torso:-.055-.035*work,torsoRoll:(person.id===nano?-1:1)*.025*check,headPitch:-.05-.08*check,headRoll:.018*Math.sin(t*.61+phase),upperL:.04+.06*active,foreL:.12+.08*work,upperR:talk?.34:.12+.06*active,foreR:talk?.22:.18+.09*work,jaw:talk?rdJawForCue(speech):0,clavicleR:.014*work,digitR:.18*active,digitL:.08*work};
  const look=rdPoint(local.x+1.1,local.z+.25*check,1.43);return {activity,look,speech:talk?speech:null};
 }
 const tableL=rdWorkSurface(person.id,-1),tableR=rdWorkSurface(person.id,1);
 // Nano : main stable, saisie de relevés. Armures : contrôle de la mesure,
 // doigts de saisie et vérification de l'écran, sans toucher un objet de loin.
 const contactL=person.id===nano?.98:.96+work*.02,contactR=(talk?.34:.96+work*.02);
 const activity={standingContact:true,tableL,tableR,contactL,contactR,torso:(person.id===nano?-.21:-.16)-.05*work,torsoRoll:(person.id===nano?-1:1)*(.012+.014*check),headPitch:-.035-.07*work-.035*nod,headRoll:.018*Math.sin(t*.61+phase),upperL:.04+.03*work,foreL:.08*work,upperR:talk?.16+.09*nod:.04,foreR:talk?.18:.04*work,jaw:talk?rdJawForCue(speech):0,clavicleL:.012*work,clavicleR:.014*work,thighL:.008*check,thighR:.008*(1-check),calfL:-.012*check,calfR:-.012*(1-check),ankleL:.004*check,ankleR:.004*(1-check),digitR:tap*.65,digitL:.08*work};
 // The right hand moves a few millimetres above the native countertop while
 // the finger curls, not centimetres through the desk.
 activity.tableR={...tableR,y:tableR.y+.012*tap};
 const look=rdLabPoint(post.x+.12*check,35.87,1.53+.15*check);
 return {activity,look,speech:talk?speech:null};}
