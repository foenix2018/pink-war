import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {linesFor} from '../dist/m01-extension-story.js';
import {lookupCampaignVoice} from '../dist/campaign-voice.js';
const cases=[["casier", "ghju", "16bd1b81525817d9492c"], ["casier", "lylu", "22b72c3dbbeb81b05117"], ["parvis", "lylu", "2d04e8387f12b4e04aef"]];
test('actual N1 gameplay prompts map to every newly verified exact voice recording',()=>{
 for(const [event,hero,id] of cases){
  const cue=linesFor(event,hero).find(l=>lookupCampaignVoice(l)?.id===id);
  assert.ok(cue,event);assert.ok(existsSync(new URL('../dist/audio/campaign-voice/'+id+'.mp3',import.meta.url)));assert.ok(lookupCampaignVoice(cue).revision);
 }
});
