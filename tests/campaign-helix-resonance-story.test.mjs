import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m10-layout.js';
import {createM10Mission} from '../dist/m10-mission.js';
import {linesFor as m10, ENDING} from '../dist/m10-story.js';
import {linesFor as m11} from '../dist/m11-story.js';
import {linesFor as m12} from '../dist/m12-story.js';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';
import {HIDEOUT_HISTORY} from '../dist/hideout-state.js';

const words=lines=>lines.map(l=>l.text).join(' ');
test('Couronne HELIX : Kessler répond à la preuve de JANUS, le bilan n’invente pas d’évacuation',()=>{
 assert.deepEqual(m10('kessler').slice(0,3).map(l=>l.who),['lylu','kessler','ghju']);
 assert.match(words(m10('kessler')),/signature.*JANUS.*J’ai signé/);
 assert.match(words(m10('archives')),/copie hors réseau/);
 assert.match(words(m10('capture')),/copie est hors réseau/);
 for(const text of [...Object.values(ENDING.text),missionDebriefCopy(10).summary,HIDEOUT_HISTORY.find(c=>c.level===10).text]) {
  assert.match(text,/passage/i);assert.match(text,/évacuation.{0,8}(?:n’est pas|non) confirmée|sans confirmation/i);
 }
});
for(const hero of ['ghju','lylu']){
 test(`Les reprises N10 suivent l’état de mission (${hero})`,()=>{
  for(const [id,recap] of [['archives','archive-resume'],['confinement','capture-resume'],['extraction','escape-resume']]){
   const stage=L.INTERACTIONS.findIndex(x=>x.id===id);
   const getItem=()=>JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id)});
   const calls=[];
   const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
   const mission=createM10Mission({game,characterId:hero,storage:{getItem,setItem(){}},hooks:{say:id=>calls.push(id)}});
   mission.start({resume:true});
   assert.equal(mission.stageId,id);assert.deepEqual(calls,[recap]);
   mission.restoreCheckpoint();assert.deepEqual(calls,[recap,recap]);
  }
 });
}
test('Traversée : GHJU laisse le choix aux civils, LYLU rend l’évacuation possible',()=>{
 assert.deepEqual(m11('civils').slice(0,3).map(l=>l.who),['civil','ghju','lylu']);
 assert.match(words(m11('civils')),/médicaments.*Personne ne sera forcé.*grilles/);
});
test('N12 : l’écho des Jardins ne révèle ni la berceuse ni les identités à AEGIS',()=>{
 assert.match(words(m12('noyau')),/aux Jardins/);
 assert.match(words(m12('extraction')),/encore le dernier départ/);
 assert.match(words(m12('fin')),/Tous les civils sont à bord/);
 assert.deepEqual(m12('memory','lylu').map(l=>l.who),['gaby','cara']);
 assert.deepEqual(m12('memory','ghju').map(l=>l.who),['gaby','cara','ghju']);
 assert.doesNotMatch(missionDebriefCopy(12).learned,/berceuse|Gabrielle|Carla/i);
});
