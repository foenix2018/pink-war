// Campaign handoff: the official N1 ending detours through the Creuset.
// « creator » et « suit » : la tenue choisie au lancement du chapitre 1 doit rester la même au Creuset et au chapitre 2.
const preferenceKeys=['renderer','quality','vr','view','creator','suit'];
function campaignMissionURL(path,hero,search){
 const incoming=new URLSearchParams(search);
 const params=new URLSearchParams({
  character:hero==='lylu'?'lylu':'ghju',source:'campaign',autostart:'1'
 });
 // Do not leak old checkpoints, preview, debug, or pause restart flags.
 for(const name of preferenceKeys){const value=incoming.get(name);if(value)params.set(name,value);}
 return './'+path+'?'+params;
}
export function creusetCampaignURL(hero,search){return campaignMissionURL('creuset-des-cendres.html',hero,search);}
export function creusetNextURL(hero,search){return campaignMissionURL('niveau2.html',hero,search);}
