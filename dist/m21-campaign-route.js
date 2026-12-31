// Canonical chapter 08 → Sables muets → chapter 09 handoff.
// Copy only display and accessibility preferences, never a replay/debug flag.
function missionURL(path,hero,search,extra={}){
 const incoming=new URLSearchParams(search);
 const params=new URLSearchParams({character:hero==='lylu'?'lylu':'ghju'});
 for(const key of ['renderer','quality','vr'])if(incoming.get(key))params.set(key,incoming.get(key));
 for(const [key,value] of Object.entries(extra))params.set(key,value);
 return './'+path+'?'+params;
}
export const sablesCampaignURL=(hero,search)=>missionURL('niveau21.html',hero,search,{route:'campaign'});
export const sablesChapter9URL=(hero,search)=>missionURL('niveau9.html',hero,search,{source:'campaign',autostart:'1'});
export const sablesChapter3URL=sablesChapter9URL; // legacy import alias: never sends the player back to N3.
export const SABLES_N02_LEAD='Les archives JANUS indiquent le Secteur Zéro sous le désert.';
export const SABLES_SUCCESS='Le relais d’ORDRE est coupé. Les 214 806 appels qu’il retenait depuis la Chute sont partis. Les schémas des unités et le plan de NOX-1 sont copiés.';
export const SABLES_NEXT='Les serres, au-dessus de Vesper, ont répondu. Des civils y tiennent encore : rejoins les Jardins suspendus.';

// Second interlude: a playable detour at the end of Act III. I3 has its own routes (i3-recit.js).
export const signatureCampaignURL=(hero,search)=>missionURL('interlude2.html',hero,search,{source:'campaign'});
export const signatureChapter13URL=(hero,search)=>missionURL('niveau13.html',hero,search,{source:'campaign',autostart:'1'});
