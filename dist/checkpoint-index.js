// Lightweight checkpoint lookup for the menu: no renderer, world or weapon data.
export const M01_CHECKPOINT_PREFIX='pink-wars-m01-checkpoint-v1-';
export const M01_CHECKPOINT_STAGES=Object.freeze(['power','archive','workshop','investigation','sabotage','exit']);
export function readM01Checkpoint(characterId,storage){
 try{
  storage ||=globalThis.localStorage;
  const s=JSON.parse(storage.getItem(M01_CHECKPOINT_PREFIX+characterId));
  return ([2,3].includes(s?.version)||s?.version===1&&['investigation','sabotage','exit'].includes(s.stage))&&s.characterId===characterId&&M01_CHECKPOINT_STAGES.includes(s.stage)&&Number.isFinite(s.kills)?s:null;
 }catch{return null;}
}

export const M01_EXTENSION_CHECKPOINT_PREFIX='pink-wars-m01x-checkpoint-v1-';
const M01_EXTENSION_STAGES=new Set(['x-cour','x-garde','x-vestiaires','x-groupe','x-remise','x-sortie','x-route','x-entree','x-bivouac','x-copie','x-depart','x-fin']);
export function readM01ExtensionCheckpoint(characterId,storage){
 try{
  storage ||=globalThis.localStorage;
  const s=JSON.parse(storage.getItem(M01_EXTENSION_CHECKPOINT_PREFIX+characterId));
  return s?.version===1&&s.characterId===characterId&&M01_EXTENSION_STAGES.has(s.stage)?s:null;
 }catch{return null;}
}

export const M01_BIS_SAVE_PREFIX='pink-wars-edition-1bis-reconstruction-1-';
export function readRebuiltCheckpoint(hero,storage){
 try{
  const s=JSON.parse((storage??globalThis.localStorage).getItem(M01_BIS_SAVE_PREFIX+hero)??'null');
  return ['ghju','lylu'].includes(hero)&&Number.isInteger(s?.stage)&&s.stage>=0&&s.stage<30&&Number.isFinite(s.x)&&Number.isFinite(s.z)?s:null;
 }catch{return null;}
}
