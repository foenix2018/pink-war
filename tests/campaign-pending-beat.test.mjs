import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAMPAIGN_BEATS,pendingCampaignBeat,campaignBeatURL} from '../dist/campaign-pending-beat.js';
import {creusetSaveKey} from '../dist/m01-creuset-state.js';
import {STORY_MAPS} from '../dist/story-map-data.js';
const store=(data={})=>({getItem:k=>data[k]??null});
const progress=n=>Object.fromEntries(STORY_MAPS.map(({n:k})=>[k,{state:k<=n?'completed':'unplayed'}]));
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('each mandatory detour survives leaving the game before starting it',()=>{
 for(const b of CAMPAIGN_BEATS){
  assert.equal(pendingCampaignBeat(progress(b.before-1),store(),STORY_MAPS)?.key,b.key);
  assert.notEqual(pendingCampaignBeat(progress(b.before-2),store())?.key,b.key);
  assert.notEqual(pendingCampaignBeat(progress(b.before),store())?.key,b.key);
 }
});
test('existing numbered checkpoint or later completion is never overwritten or blocked',()=>{
 for(const b of CAMPAIGN_BEATS){
  const p=progress(b.before-1);p[b.before]={state:'checkpoint'};
  assert.equal(pendingCampaignBeat(p,store()),null);
  p[b.before]={state:'unplayed'};p[b.before+1]={state:'completed'};
  assert.equal(pendingCampaignBeat(p,store()),null);
 }
});
test('a completed detour for either character counts, but a partial or malformed save does not',()=>{
 for(const hero of ['ghju','lylu']){
  const saves=[
   [creusetSaveKey(hero),{version:2,completed:true},{version:2,checkpoint:'descente',completed:false}],
   ['pink-war-sables-radio-'+hero,{completed:true},{phase:'gallery'}],
   ['pw-signature-1-'+hero,{done:true},{zone:3,done:false}],
   ['pink-wars-prix-du-choix-'+hero,{version:1,started:true,completed:true},{version:1,started:true,completed:false}],
   ['pink-wars-interlude3-v1-'+hero,{version:1,fini:true},{version:1,vague:2,fini:false}],
  ];
  for(const [i,[key,done,partial]] of saves.entries()){
   const beat=CAMPAIGN_BEATS[i],p=progress(beat.before-1);
   assert.equal(pendingCampaignBeat(p,store({[key]:JSON.stringify(done)})),null);
   assert.equal(pendingCampaignBeat(p,store({[key]:JSON.stringify(partial)})).key,beat.key);
   assert.equal(pendingCampaignBeat(p,store({[key]:'bad json'})).key,beat.key);
  }
 }
});
test('detour destinations preserve hero and graphics, strip debug and old checkpoints',()=>{
 const paths=['/creuset-des-cendres.html','/niveau21.html','/interlude2.html','/interlude-prix-du-choix.html','/planque.html'];
 for(const h of ['ghju','lylu'])for(const [i,b] of CAMPAIGN_BEATS.entries()){
  const u=new URL(campaignBeatURL(b,h,'?renderer=webgl&quality=high&debug=1&resume=0',store()),'https://example.test');
  assert.equal(u.pathname,paths[i]);
  for(const [k,v] of Object.entries({character:b.key==='prix-du-choix'?'lylu':h,renderer:'webgl',quality:'high'}))assert.equal(u.searchParams.get(k),v);
  assert.equal(u.searchParams.get('debug'),null);assert.equal(u.searchParams.get('resume'),b.key==='prix-du-choix'?'1':null);if(b.key==='prix-du-choix')assert.equal(u.searchParams.get('returnCharacter'),h);
 }
 const b=CAMPAIGN_BEATS[4],key='pink-wars-interlude3-v1-ghju';
 assert.match(campaignBeatURL(b,'ghju','',store({[key]:JSON.stringify({version:1,vague:2})})),/^\.\/interlude3\.html\?/);
});
test('real entry, map and refuge use the gate; refuge opens the playable prequel and written reports retain special routes',()=>{
 assert.match(src('entry.js'),/campaignBeatURL\(beat,character,prefs,localStorage\)/);
 assert.match(src('campaign-story-source.js'),/pendingCampaignBeat\(source.progress\(\),storage,source.maps\)/);
 assert.match(src('story-map.js'),/storyIndex=\(\)=>/);
 assert.match(src('story-map.js'),/if\(interludeLocked\(c\)\)\{bump\('locked'\);return;/);
 assert.doesNotMatch(src('story-map.js'),/Après Les Profondeurs, avant Le Convoi/);
 assert.match(src('planque.js'),/onPrequel:.*prequel-jouable\.html/);
 assert.match(src('planque.js'),/campaignBeatURL\(beat,characterId,prefs,localStorage\)/);
 assert.match(src('hideout-links.js'),/story&&nextURL&&!mandatoryReturn&&!\[1,2,3,4\]/);
 assert.match(src('hideout-links.js'),/filmURL=level===20\?'\.\/epilogue\.html/);
});
