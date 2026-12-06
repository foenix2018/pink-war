import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m09-layout.js';
import {createM09Mission} from '../dist/m09-mission.js';
import {linesFor as m02} from '../dist/m02-extension-story.js';
import {linesFor as m03} from '../dist/m03-story.js';
import {linesFor as m04} from '../dist/m04-story.js';
import {linesFor as m05, LOGS as ligne9, ENDING as ligne9Ending} from '../dist/ligne9-story.js';
import {linesFor as m08} from '../dist/m08-story.js';
import {linesFor as m09} from '../dist/m09-story.js';
import {HIDEOUT_HISTORY} from '../dist/hideout-state.js';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';

const dialogue=(lines)=>lines.map(x=>x.text).join(' ');
for(const [hero,other] of [['ghju','LYLU'],['lylu','GHJU']]){
 test(`Les traces ne deviennent pas un contact confirmé avant JANUS (${hero})`,()=>{
  assert.match(dialogue(m02('fin',hero)),new RegExp(`Ça pourrait être ${other}`));
  assert.doesNotMatch(dialogue(m03('treuilOk',hero)),/il est vivant|elle est vivante/i);
  assert.match(missionDebriefCopy(3,{characterId:hero}).learned,new RegExp(`pourrait être ${other}.*pas confirmée`));
  assert.match(dialogue(m04('stab2',hero)),/Varenne/);
  assert.match(dialogue(m08('fin',hero)),/Canal AEGIS vérifié/);
  assert.ok(m08('fin',hero).some(line=>line.who===other.toLowerCase()),'the authenticated sibling speaks directly');
  assert.match(missionDebriefCopy(8,{characterId:hero}).next,new RegExp(`confirmé le contact avec ${other}`));
 });

 test(`N09 reprend avec le bon briefing de part et d’autre des retrouvailles (${hero})`,()=>{
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
  const callouts=[];
  const storage=new Map();
  storage.setItem=storage.set;storage.getItem=storage.get;storage.removeItem=storage.delete;
  const mission=createM09Mission({game,characterId:hero,storage,hooks:{say:x=>callouts.push(x)}});
  mission.start();
  assert.equal(callouts.at(-1),'intro');
  assert.match(dialogue(m09(callouts.at(-1),hero)),/chacun de son côté/);
  const stage=L.STAGE_INDEX.meeting+1;
  storage.set(`pink-wars-m09-checkpoint-v1-${hero}`,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),breached:true}));
  mission.start({resume:true});
  assert.equal(mission.stage,stage);
  assert.equal(callouts.at(-1),'reunion-resume');
  assert.match(dialogue(m09(callouts.at(-1),hero)),/Vous êtes réunis/);
  assert.match(missionDebriefCopy(9,{characterId:hero}).summary,/se sont retrouvés/);
 });
}

test('Le livre du refuge et la feuille de mission préservent la révélation du N15',()=>{
 const chapter=level=>HIDEOUT_HISTORY.find(item=>item.level===level);
 for(const level of [13,14]){
  assert.doesNotMatch(chapter(level).text,/Gabrielle|Carla/);
  assert.doesNotMatch(missionDebriefCopy(level).learned,/Gabrielle|Carla/);
 }
 assert.match(chapter(13).text,/identités restent scellées/);
 assert.match(missionDebriefCopy(15).learned,/consciences de Gabrielle et Carla/);
});

test('N05 distingue le marquage, le message daté et le contact actuel',()=>{
 assert.match(dialogue(m05('courant','ghju')),/peut dater de la Chute/);
 assert.match(dialogue(m05('courant','lylu')),/Le trait bleu, c’est moi/);
 assert.match(ligne9['relais-orme'].body[0],/17\/11\/2189.*LYLU → GHJU/);
 assert.match(dialogue(m05('orme','lylu')),/Aucun accusé/);
 assert.match(dialogue(m05('orme','ghju')),/Quand on le retrouvera/);
 assert.match(ligne9Ending.text.ghju,/aucun accusé de réception/);
});
