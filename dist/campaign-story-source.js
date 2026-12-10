import {STORY_MAPS} from './story-map-data.js';
import {m03PreviewMaps} from './m03-reconstruction-campaign.js?v=canonique-2';
import {readM03ReconstructionSave} from './m03-reconstruction-save.js?v=checkpoint-safe-1';
import {readCampaignCheckpoint,readCampaignProgress} from './campaign-progress.js?v=janus-04';

export function campaignStorySource(hero){
 return {
  maps:m03PreviewMaps(STORY_MAPS),hero,
  progress(){
   const progress=readCampaignProgress(),character=hero();
   if(progress[3]?.state!=='completed'&&readM03ReconstructionSave(character))
    progress[3]={state:'checkpoint',heroes:[character]};
   return progress;
  },
  save:level=>level===3?readM03ReconstructionSave(hero()):readCampaignCheckpoint(level,hero()),
 };
}
