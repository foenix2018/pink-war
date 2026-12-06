import {createM20Mission} from './m20-mission.js?v=m20-convergence-v2';

export const m20BisSaveKey=characterId=>'pink-wars-m20bis-checkpoint-v1-'+(characterId==='lylu'?'lylu':'ghju');

// Delegate the physical objectives, the canonical 42-second farewell and the
// two quiet relays to the same rules without exposing either campaign key.
export function createM20BisMission({characterId='ghju',storage=globalThis.localStorage,...options}={}){
 const key=m20BisSaveKey(characterId);
 const isolated={
  getItem:()=>storage?.getItem(key)??null,
  setItem:(_ignored,value)=>storage?.setItem(key,value),
  removeItem:()=>storage?.removeItem(key)
 };
 return createM20Mission({...options,characterId,storage:isolated,campaign:false});
}
