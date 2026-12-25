import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_MAPS} from '../dist/story-map-data.js';
import {buildCards,actOf,storyStatus,replayStatus,nextStoryChapter} from '../dist/story-map-model.js';
import {signatureCampaignURL,signatureChapter13URL} from '../dist/m21-campaign-route.js';

test('interludes finish acts II, III and IV without changing chapter IDs or progression',()=>{
 const cards=buildCards(STORY_MAPS,{interlude:true,signature:true,reserved:true});
 assert.deepEqual(cards.filter(c=>c.kind==='map').map(c=>c.map.n),STORY_MAPS.map(c=>c.n));
 const specials=cards.filter(c=>c.kind==='interlude');
 assert.deepEqual(specials.map(c=>[c.number,cards[cards.indexOf(c)-1].map.n,cards[cards.indexOf(c)+1].map.n,actOf(c).n]),[[1,8,9,2],[2,12,13,3],[3,16,17,4]]);
 assert.equal(specials[1].key,'signature');assert.equal(specials[2].title,'ORDRE CONTRE-ATTAQUE');
 const oldSave=Object.fromEntries(STORY_MAPS.slice(0,16).map(m=>[m.n,{state:'completed'}]));
 assert.equal(nextStoryChapter(oldSave),17);
 assert.equal(storyStatus(specials[2],oldSave),'reserved');assert.equal(replayStatus(specials[2],oldSave,{creator:true}),'reserved');
});
test('N12 to I2 to N13: preserves hero, renderer, quality and VR, not debug or replay flags',()=>{
 for(const character of ['ghju','lylu']){
  const incoming='?renderer=webgl&quality=balanced&vr=1&aerial=1&replay=1';
  const base='https://test.invalid/';
  const first=new URL(signatureCampaignURL(character,incoming),base);
  const next=new URL(signatureChapter13URL(character,first.search),base);
  assert.equal(first.pathname,'/interlude2.html');assert.equal(next.pathname,'/niveau13.html');
  for(const u of [first,next]){for(const [k,v] of Object.entries({character,source:'campaign',renderer:'webgl',quality:'balanced',vr:'1'}))assert.equal(u.searchParams.get(k),v);
   assert.equal(u.searchParams.has('aerial'),false);assert.equal(u.searchParams.has('replay'),false);}
  assert.equal(next.searchParams.get('autostart'),'1');
 }
});
