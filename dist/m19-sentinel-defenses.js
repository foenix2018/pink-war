import {createCampaignOrdreDefenses} from './campaign-ordre-defenses.js?v=m19-1';
import {createCampaignRec04} from './campaign-rec04.js?v=m19-1';
import {M19_SENTINEL_DEFENSES,M19_SENTINEL_REC04,m19DefensePhase} from './m19-sentinel-defense-sites.js';

export function createM19SentinelDefenses(T,scene,{notice,ground}={}){
 const fixed=createCampaignOrdreDefenses(T,scene,M19_SENTINEL_DEFENSES,{notice});
 const drone=createCampaignRec04(T,scene,M19_SENTINEL_REC04,{notice,trackingLine:'ORDRE · REC-04 EN REPÉRAGE'});
 let phase=m19DefensePhase('');
 return {
  update(game,stage){
   phase=m19DefensePhase(stage);
   fixed.setPhase(phase);fixed.update(game);
   drone.update(game,{...phase,ground});
  },
  hitbox(start,end,near){
   if(!phase.active)return null;
   const hit=fixed.findHit(start,end,near);
   return drone.hitbox(start,end,hit?.t??near)??hit;
  },
  impact(target,game){return target.id==='rec04'?drone.impact(game):fixed.impact(target,game);},
  reset(){phase=m19DefensePhase('');fixed.reset();drone.reset();},
  audioSource:()=>drone.audioSource(),
  snapshot:()=>({...fixed.snapshot(),rec04:drone.snapshot()}),
  dispose(){fixed.dispose();drone.dispose();}
 };
}
