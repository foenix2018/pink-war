import test from 'node:test';
import assert from 'node:assert/strict';
import {actOf,buildCards,cardIndexForMode,nextStoryChapter,replayStatus,step,storyStatus} from '../dist/story-map-model.js';

test('the interlude is after level 8 in act II, before level 9 in act III',()=>{
 const cards=buildCards(undefined,{interlude:true});
 const i=cardIndexForMode(cards,'sables-muets');
 assert.deepEqual(cards.slice(i-1,i+2).map(c=>c.key),['campaign8','sables-muets','campaign9']);
 assert.equal(actOf(cards[i])?.n,2);
 assert.equal(step(cards,{card:i-1,zone:4},'chapter-next').card,i);
 assert.equal(step(cards,{card:i,zone:0},'chapter-next').card,i+1);
 assert.equal(actOf(cards[i+1])?.n,3);
 assert.equal(step(cards,{card:i+1,zone:0},'chapter-prev').card,i);
 assert.equal(step(cards,{card:i,zone:0},'zone-next').moved,false);
});

test('the card keeps chapter numbers, campaign progress and optional callers unchanged',()=>{
 const old=buildCards(),newCards=buildCards(undefined,{interlude:true});
 assert.deepEqual(newCards.filter(c=>c.kind!=='interlude'),old);
 const interlude=newCards.find(c=>c.kind==='interlude');
 const progress={1:{state:'completed'},2:{state:'completed'}};
 assert.equal(nextStoryChapter(progress),3);
 assert.equal(storyStatus(interlude,progress),'free');
 assert.equal(replayStatus(interlude,progress),'ok');
 assert.equal(buildCards([{n:8,mode:'campaign8'}],{interlude:true}).some(c=>c.kind==='interlude'),false);
});
