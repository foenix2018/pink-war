// Canonical chapter 02 → Sables muets → chapter 03 handoff.
// Copy only display and accessibility preferences, never a replay/debug flag.
function missionURL(path,hero,search,extra={}){
 const incoming=new URLSearchParams(search);
 const params=new URLSearchParams({character:hero==='lylu'?'lylu':'ghju'});
 for(const key of ['renderer','quality','vr'])if(incoming.get(key))params.set(key,incoming.get(key));
 for(const [key,value] of Object.entries(extra))params.set(key,value);
 return './'+path+'?'+params;
}
export const sablesCampaignURL=(hero,search)=>missionURL('niveau21.html',hero,search,{route:'campaign'});
export const sablesChapter3URL=(hero,search)=>missionURL('niveau3.html',hero,search);
export const SABLES_N02_LEAD='Le module du Directoire indique une balise sous le désert. Intercepter ses ordres avant de rejoindre le convoi.';
export const SABLES_SUCCESS='Le relais d’ORDRE ne transmet plus d’alertes. Les ordres copiés confirment la destination du convoi 02 : la gare de fret de l’Anneau logistique.';
export const SABLES_NEXT='Inès t’attend à Vesper. Rejoins son ambulance avant l’arrivée du convoi.';

// Second interlude: a playable detour at the end of Act III. I3 has its own routes (i3-recit.js).
export const signatureCampaignURL=(hero,search)=>missionURL('interlude2.html',hero,search,{source:'campaign'});
export const signatureChapter13URL=(hero,search)=>missionURL('niveau13.html',hero,search,{source:'campaign',autostart:'1'});
