// Départ à une zone choisie sur la carte Histoire.
// Les chapitres 9 à 20 reprennent à l'étape inscrite dans leur point de contrôle
// (clé pink-wars-mNN-checkpoint-vK-<héros>, {version:1,stage,done:[ids des étapes passées],reads}) : la carte
// écrit ce point de contrôle au lancement, puis lance le chapitre avec resume=1. Les chapitres 1 à 8 n'ont
// pas de point de contrôle par étape : ils démarrent au début.
import {STORY_START_CHAPTERS} from './story-map-data.js';
import {m19CheckpointKey} from './m19-checkpoint-index.js';

export const zoneStartSupported=level=>STORY_START_CHAPTERS.includes(Number(level));
export function checkpointKey(level,hero){
 if(Number(level)===19)return m19CheckpointKey(hero);
 const chapter=String(level).padStart(2,'0');
 return `pink-wars-m${chapter}-checkpoint-v${Number(level)===13?3:1}-${hero}`;
}
function readJSON(storage,key){try{return JSON.parse(storage.getItem(key)||'null');}catch{return null;}}

/** Prépare le point de contrôle pour démarrer `level` à l'étape `stage`.
 *  Retourne {resume,changed,reason}. N'écrit rien hors des chapitres 9 à 20. */
export function prepareZoneStart({level,hero,stage,ids,storage}){
 level=Number(level);
 if(!zoneStartSupported(level)||!storage||!Array.isArray(ids)||!Number.isInteger(stage)||stage<0||stage>=ids.length)return {resume:false,changed:false,reason:'unsupported'};
 const key=checkpointKey(level,hero),saved=readJSON(storage,key);
 const keep=saved&&saved.version===1&&saved.stage===stage&&Array.isArray(saved.done)&&saved.done.length===stage&&saved.done.every((id,i)=>id===ids[i]);
 if(keep)return {resume:true,changed:false,reason:'same-stage'};
 try{
  if(level===19)storage.removeItem('pink-wars-ile-v1-'+hero);   // l'île se rejoue depuis le largage
  if(stage===0){storage.removeItem(key);return {resume:false,changed:!!saved,reason:'fresh'};}
  storage.setItem(key,JSON.stringify({version:1,stage,done:ids.slice(0,stage),reads:[],quietIndex:0}));
  return {resume:true,changed:true,reason:'written'};
 }catch{return {resume:false,changed:false,reason:'storage'};}
}
