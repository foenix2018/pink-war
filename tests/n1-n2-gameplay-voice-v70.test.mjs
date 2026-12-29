import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {linesFor as n1} from '../dist/m01-extension-story.js';
import {linesFor as n2} from '../dist/m02-extension-story.js';
import {lookupCampaignVoice} from '../dist/campaign-voice.js';
const cases=[[2, "registre", "ghju", "584acdf7a4005066ca72"]];
test('actual N1/N2 gameplay prompts match every new verified recording exactly',()=>{
 for(const [chapter,event,hero,id] of cases){
  const cue=(chapter===1?n1:n2)(event,hero).find(l=>lookupCampaignVoice(l)?.id===id);
  assert.ok(cue,event);assert.ok(existsSync(new URL('../dist/audio/campaign-voice/'+id+'.mp3',import.meta.url)));assert.ok(lookupCampaignVoice(cue).revision);
 }
});
