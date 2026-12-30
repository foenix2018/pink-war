import {pendingCampaignBeat} from './campaign-pending-beat.js?v=prison-1';
import {STORY_MAPS} from './story-map-data.js';
import {m03PreviewMaps} from './m03-reconstruction-campaign.js?v=canonique-2';
import {readM03ReconstructionSave} from './m03-reconstruction-save.js?v=checkpoint-safe-1';
import {readCampaignCheckpoint,readCampaignProgress} from './campaign-progress.js?v=janus-04-n08-checkpoint-1';

export function campaignStorySource(hero){
 const source={
  maps:m03PreviewMaps(STORY_MAPS),hero,
  progress(){
   const progress=readCampaignProgress(),character=hero();
   if(progress[3]?.state!=='completed'&&readM03ReconstructionSave(character))
    progress[3]={state:'checkpoint',heroes:[character]};
   return progress;
  },
  pendingBeat(){let storage;try{storage=localStorage;}catch{}return pendingCampaignBeat(source.progress(),storage,source.maps);},
  save:level=>level===3?readM03ReconstructionSave(hero()):readCampaignCheckpoint(level,hero()),
 };
 return source;
}
