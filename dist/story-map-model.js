// Menu Histoire : logique pure de la carte tactique (cartes, navigation, états, caméra, gestes).
// Aucun accès au DOM : testable sous Node (tests/story-map.test.mjs).
import {STORY_ACTS,STORY_MAPS,STORY_START_CHAPTERS} from './story-map-data.js';

export const PREQUEL_CARD=Object.freeze({kind:'prequel',key:'prequel',title:'PRÉQUEL — LE JOUR DE LA CHUTE',sub:'Préquel jouable · Sept ans avant'});
const ACT_II_END=STORY_ACTS.find(a=>a.n===2).chapters.at(-1),ACT_III_START=STORY_ACTS.find(a=>a.n===3).chapters[0];
export const SABLES_CARD=Object.freeze({kind:'interlude',key:'sables-muets',number:1,title:'LES SABLES MUETS',sub:'Désert · ancienne mine · Secteur Zéro',after:ACT_II_END,before:ACT_III_START});
export const SIGNATURE_CARD=Object.freeze({kind:'interlude',number:2,key:'signature',after:12,before:13,title:'LA SIGNATURE',sub:'Vesper · Centre de tri · Infiltration'});
export const PRISON_CARD=Object.freeze({kind:'interlude',number:'13A',key:'prix-du-choix',after:13,before:14,title:'LE PRIX DU CHOIX',sub:'Côte et frontière de Vesper · Prison du BIO-LAB'});
export const COUNTERATTACK_CARD=Object.freeze({kind:'interlude',number:3,key:'ordre-contre-attaque',after:16,before:17,title:'ORDRE CONTRE-ATTAQUE',sub:'Refuge AEGIS · Poste de défense · Siège'});
export const EPILOGUE_CARD=Object.freeze({kind:'epilogue',key:'epilogue',mode:'epilogue',title:'ÉPILOGUE — LE PREMIER MATIN',sub:'Cinématique finale · l’aube de Vesper'});

/** Ordre du balayage gauche/droite : préquel, chapitres 01 à 20, épilogue. */
export function buildCards(maps=STORY_MAPS,{interlude=false,signature=false,counterattack=false,prison=false}={}){
 const specials=[interlude&&SABLES_CARD,signature&&SIGNATURE_CARD,prison&&PRISON_CARD,counterattack&&COUNTERATTACK_CARD].filter(c=>c&&maps.some(m=>m.n===c.before));
 return [PREQUEL_CARD,...maps.flatMap(map=>[{kind:'map',key:map.mode,map},...specials.filter(c=>c.after===map.n)]),EPILOGUE_CARD];
}
export const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export function actOf(card){
 if(!card)return null;
 if(card.kind==='prequel')return null;
 if(card.kind==='epilogue')return null;
 if(card.kind==='interlude')return STORY_ACTS.find(a=>a.chapters.includes(card.after))||null;
 return STORY_ACTS.find(a=>a.n===card.map.a)||null;
}
export function cardIndexForMode(cards,mode){
 const i=cards.findIndex(c=>c.key===mode||c.mode===mode);return i<0?-1:i;
}
export function cardIndexForAct(cards,actNumber){
 return cards.findIndex(c=>c.kind==='map'&&c.map.a===actNumber);
}
export const isStartable=map=>STORY_START_CHAPTERS.includes(map.n);

/** État d'un point : terminé / checkpoint / non parcouru.
 *  `save` = checkpoint lu pour ce héros (ou null) ; `chapterState` = 'completed'|'checkpoint'|'unplayed'. */
export function dotState(map,dot,{chapterState='unplayed',save=null}={}){
 if(chapterState==='completed')return 'completed';
 if(!save)return 'unplayed';
 let at=-1;
 if(Number.isInteger(save.stage))at=save.stage;
 else if(typeof save.stage==='string'&&Array.isArray(map.d)){
  // Chapitres 1 et 2 : le point de contrôle nomme l'étape.
  const hit=map.d.find(d=>d.q&&d.q.includes(save.stage));
  if(!hit)return 'unplayed';
  at=hit.s;
  if(dot.s<hit.s)return 'completed';
  return dot.s===hit.s?'checkpoint':'unplayed';
 }
 if(at<0)return 'unplayed';
 if(dot.e<at)return 'completed';
 if(dot.s<=at&&at<=dot.e)return 'checkpoint';
 return 'unplayed';
}
export function chapterStateOf(progress,level){return progress?.[level]?.state||'unplayed';}

/** Projection monde → plan (nord en haut : z croissant vers le bas du monde = haut de l'écran inversé). */
export function projector(map,{size=1000,pad=70}={}){
 const [x0,z0,x1,z1]=map.b,w=Math.max(20,x1-x0),h=Math.max(20,z1-z0),k=size/Math.max(w,h);
 const W=w*k+pad*2,H=h*k+pad*2;
 return {k,W,H,pad,X:x=>(x-x0)*k+pad,Y:z=>(z1-z)*k+pad,size};
}
/** Rectangle (en unités du plan) de la plus petite zone contenant le point, sinon un carré autour. */
export function focusRect(map,P,dot){
 let best=null;
 for(const r of map.r){
  if(r[4]==='l'||r[4]==='f')continue;
  if(dot.x>=r[0]&&dot.x<=r[2]&&dot.z>=r[1]&&dot.z<=r[3]){const a=(r[2]-r[0])*(r[3]-r[1]);if(!best||a<best.a)best={a,r};}
 }
 if(best){const r=best.r;return {x:(P.X(r[0])+P.X(r[2]))/2,y:(P.Y(r[1])+P.Y(r[3]))/2,w:Math.abs(P.X(r[2])-P.X(r[0])),h:Math.abs(P.Y(r[1])-P.Y(r[3]))};}
 return {x:P.X(dot.x),y:P.Y(dot.z),w:P.k*70,h:P.k*70};
}
/** Caméra : échelle et translation du monde-plan pour centrer le point choisi (ou vue d'ensemble). */
export function cameraFor(map,P,dot,{zoom=true,minScale=1,maxScale=2.3}={}){
 if(!dot||!zoom)return {s:1,tx:0,ty:0};
 const f=focusRect(map,P,dot);
 const need=Math.max(f.w*1.35/P.W,f.h*1.35/P.H,.001);
 const s=clamp(1/need,Math.max(minScale,1.35),maxScale);
 const px=P.X(dot.x),py=P.Y(dot.z);
 let tx=P.W/2-px*s,ty=P.H/2-py*s;
 // Le plan ne quitte jamais le cadre.
 tx=clamp(tx,P.W-P.W*s,0);ty=clamp(ty,P.H-P.H*s,0);
 return {s,tx,ty};
}

/** Interprétation d'un geste : l'axe dominant gagne ; glisser vers la gauche = chapitre suivant,
 *  glisser vers le haut = zone suivante (on « monte » dans le chapitre). */
export function swipeIntent(dx,dy,{threshold=44,lock=1.25}={}){
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<threshold)return null;
 if(ax>=ay*lock)return dx<0?'chapter-next':'chapter-prev';
 if(ay>=ax*lock)return dy<0?'zone-next':'zone-prev';
 return null;
}
export function wheelIntent(dx,dy,{shift=false,threshold=24}={}){
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<threshold)return null;
 if(shift||ax>ay)return (dx||dy)>0?'chapter-next':'chapter-prev';
 return dy>0?'zone-next':'zone-prev';
}
export function keyIntent(key){
 return {ArrowLeft:'chapter-prev',ArrowRight:'chapter-next',ArrowUp:'zone-next',ArrowDown:'zone-prev',PageUp:'chapter-prev',PageDown:'chapter-next'}[key]||null;
}
/** Applique une intention à la position (carte, zone). Retourne la nouvelle position et si elle a changé. */
export function step(cards,pos,intent,zoneOf=()=>0){
 let {card,zone}=pos;
 if(intent==='chapter-next'||intent==='chapter-prev'){
  const next=clamp(card+(intent==='chapter-next'?1:-1),0,cards.length-1);
  if(next===card)return {card,zone,moved:false};
  return {card:next,zone:zoneOf(next),moved:true};
 }
 const n=cards[card].kind==='map'?cards[card].map.d.length:0;
 if(!n)return {card,zone,moved:false};
 const next=clamp(zone+(intent==='zone-next'?1:-1),0,n-1);
 return {card,zone:next,moved:next!==zone};
}
/** Zone à ouvrir en entrant dans un chapitre : celle du point de contrôle, sinon la première. */
export function defaultZone(map,{chapterState,save}={}){
 if(!map?.d?.length)return 0;
 const i=map.d.findIndex(d=>dotState(map,d,{chapterState,save})==='checkpoint');
 return i<0?0:i;
}
// ───────── Modes de la carte : « Histoire » (la suite logique imposée) et « Rejouer un niveau » (choix libre).
export const STORY_MODE_KEY='pink-wars-story-mode-v1';
export const STORY_MODES=Object.freeze(['story','replay']);
export const normalizeStoryMode=value=>value==='replay'?'replay':'story';
export function readStoryMode(storage){try{return normalizeStoryMode(storage?.getItem(STORY_MODE_KEY));}catch{return 'story';}}
export function writeStoryMode(storage,value){try{storage?.setItem(STORY_MODE_KEY,normalizeStoryMode(value));}catch{}}
/** Chapitre imposé par le mode Histoire : le premier, dans l'ordre de la campagne, qui n'est pas terminé (null = histoire finie). */
export function nextStoryChapter(progress,maps=STORY_MAPS){
 for(const map of [...maps].sort((a,b)=>a.n-b.n))if(chapterStateOf(progress,map.n)!=='completed')return map.n;
 return null;
}
/** Statut d'une carte en mode Histoire : 'story' (à jouer maintenant), 'done', 'locked', 'free' (cinématiques et interludes). */
export function storyStatus(card,progress,maps=STORY_MAPS){
 if(card.kind==='prequel')return 'free';
 if(card.kind==='epilogue')return 'free';
 if(card.kind==='interlude')return 'free';
 if(card.map.n===nextStoryChapter(progress,maps))return 'story';
 return chapterStateOf(progress,card.map.n)==='completed'?'done':'locked';
}
/** Statut d'une carte en mode « Rejouer un niveau » : 'ok' si le chapitre a déjà été joué (terminé ou point de contrôle),
 *  'unplayed' sinon (à débloquer par le mode Histoire). Préquel et épilogue restent libres.
 *  En mode Créateur, tous les chapitres sont ouverts, pour les tester. */
export function replayStatus(card,progress,{creator=false}={}){
 if(card.kind!=='map'||creator)return 'ok';
 return chapterStateOf(progress,card.map.n)==='unplayed'?'unplayed':'ok';
}
/** Carte sur laquelle le mode Histoire s'ouvre : le chapitre imposé, sinon (histoire finie) le dernier chapitre. */
export function storyCardIndex(cards,progress,maps=STORY_MAPS){
 const next=nextStoryChapter(progress,maps),maps_=cards.map((c,i)=>[c,i]).filter(([c])=>c.kind==='map');
 const hit=next==null?maps_.at(-1):maps_.find(([c])=>c.map.n===next);
 return hit?hit[1]:Math.min(1,cards.length-1);
}
/** Zone où le mode Histoire reprend : celle du point de contrôle, sinon la première. Retourne {zone,stage}. */
export function storyResume(map,info){
 const zone=defaultZone(map,info),d=map.d[zone]||map.d[0];
 return {zone,stage:isStartable(map)&&d?d.s:0};
}
export const pad2=n=>String(n).padStart(2,'0');
export function summary(card,zone){
 if(card.kind==='prequel')return `${card.title}. ${card.sub}.`;
 if(card.kind==='epilogue'||card.kind==='interlude')return `${card.title}. ${card.sub}.`;
 const d=card.map.d[zone];
 return `Chapitre ${pad2(card.map.n)} — ${card.map.t}. Zone ${zone+1} sur ${card.map.d.length} : ${d?.n||''}.`;
}

