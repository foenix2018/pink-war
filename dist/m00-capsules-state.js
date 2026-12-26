// Stable M00 IDs; the 2191 chapter knows only the two serial numbers, not identities.
export const CAPSULE_IDS=Object.freeze(['capsules-arrival','capsule-rose','capsule-blue','capsule-names','capsules-exit']);
export const capsuleOwner=id=>id==='capsule-rose'?'ghju':id==='capsule-blue'?'lylu':null;
export const capsuleColor=id=>id==='capsule-rose'?'rose':id==='capsule-blue'?'bleu':null;
export function capsuleState(stageId){const i=CAPSULE_IDS.indexOf(stageId);return {rose:i>1?1:0,bleu:i>2?1:0};}
export function canOpenWithHero(stageId,hero){return capsuleOwner(stageId)===hero;}
export function capsuleReveal(progress){const q=Math.min(1,Math.max(0,Number(progress)||0));const t=Math.min(1,Math.max(0,(q-.58)/.42));return t*t*(3-2*t);}
