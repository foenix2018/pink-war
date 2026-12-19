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
 test(`Les deux héros restent en liaison : l’autre tient un autre poste, jamais perdu (${hero})`,()=>{
  assert.match(dialogue(m02('fin',hero)),/tient l’autre quai|tient le quai du haut/);
  assert.doesNotMatch(dialogue(m03('treuilOk',hero)),/il est vivant|elle est vivante/i);
  assert.match(missionDebriefCopy(3,{characterId:hero}).learned,new RegExp(`liaison avec ${other}`));
  assert.match(dialogue(m04('stab2',hero)),/Varenne/);
  assert.match(dialogue(m08('fin',hero)),/Canal AEGIS vérifié/);
  assert.ok(m08('fin',hero).some(line=>line.who===other.toLowerCase()),'the authenticated sibling speaks directly');
  assert.match(missionDebriefCopy(8,{characterId:hero}).next,new RegExp(`confirmé la liaison avec ${other}`));
 });

 test(`N09 reprend avec le bon briefing de part et d’autre de la jonction (${hero})`,()=>{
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
  assert.match(dialogue(m09(callouts.at(-1),hero)),/Jonction faite/);
  assert.match(missionDebriefCopy(9,{characterId:hero}).summary,/ont fait leur jonction/);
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
 assert.match(ligne9['relais-orme'].body[0],/17\/11\/2189.*LYLU et GHJU → VEILLE-4/);
 assert.match(dialogue(m05('orme','lylu')),/Aucun accusé/);
 assert.match(dialogue(m05('orme','ghju')),/n’a jamais lâché une piste/);
 assert.match(ligne9Ending.text.ghju,/aucun accusé de réception/);
});

test('Le livre du refuge distingue les deux choix au convoi 03, sans en inventer un',async()=>{
 const {recordHideoutArrival,readHideoutProfile,historyForHero}=await import('../dist/hideout-state.js');
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const read=who=>historyForHero(readHideoutProfile(who,storage));
 recordHideoutArrival({level:2,characterId:'ghju',choice:'escort',completed:true,storage});
 recordHideoutArrival({level:2,characterId:'lylu',choice:'proof',completed:true,storage});
 assert.match(read('ghju')[0].text,/convoi 02 est déjà parti.*prisonniers du convoi 03 ont été libérés/);
 assert.doesNotMatch(read('ghju')[0].text,/caisses ont été sorties/);
 assert.match(read('lylu')[0].text,/six caisses ont été sorties du convoi 03/);
 assert.doesNotMatch(read('lylu')[0].text,/ont été libérés/);
 const legacy=historyForHero({completed:[2],choice:null})[0].text;
 assert.match(legacy,/convoi 02/);
 assert.doesNotMatch(legacy,/convoi 03/);
});

test('Le livre ne révèle que les faits confirmés au terme du chapitre',async()=>{
 const {historyForHero}=await import('../dist/hideout-state.js');
 const read=(...completed)=>historyForHero({completed}).map(e=>e.text);
 const [n11,n14]=read(11,14);
 assert.match(n11,/ouvert un corridor d’évacuation/);
 assert.doesNotMatch(n11,/évacué le secteur/);
 assert.match(n14,/nœud de la Tour, pas l’ensemble de CONVERGENCE/);
 assert.doesNotMatch(read(13,14).join(' '),/Gabrielle|Carla/);
 const [n15,n16,n17,n18]=read(15,16,17,18);
 assert.match(n15,/consciences de Gabrielle et Carla/);
 assert.match(n16,/ont choisi la façon dont elles veulent être appelées/);
 assert.match(n17,/Vesper reste en partie occupée/);
 assert.match(n18,/validée, pas engagée.*Aucun accord/);
});

test('Prologue et N01 : 21 h 09 désigne une réception, pas une preuve que les parents émettent encore',async()=>{
 const {PREQUEL}=await import('../dist/prequel-story.js');
 const {missionJournal}=await import('../dist/m01-narrative.js');
 const {logFor}=await import('../dist/m01-extension-story.js');
 const signal=PREQUEL.find(p=>p.id==='signal').paragraphs.join(' ');
 assert.match(signal,/21 h 09.*enregistreur.*capte une retransmission automatique/);
 assert.match(signal,/On ignore d’où est partie l’émission/);
 assert.doesNotMatch(signal,/Archives végétales|Quelqu’un a rétabli le relais/);
 assert.match(missionJournal('archive').lines.join(' '),/SOURCE NON LOCALISÉE/);
 assert.match(missionJournal('investigation').lines.join(' '),/La piste mène aux Archives végétales/);
 assert.match(logFor('registre','ghju').stamp,/17\/11\/2189, 05 H 58/);
});

test('JANUS : la signature précède le déploiement canonique de 03 h 17',async()=>{
 const {PREQUEL}=await import('../dist/prequel-story.js');
 const {logFor}=await import('../dist/m08-story.js');
 const pro=PREQUEL.find(p=>p.id==='mise-a-jour').paragraphs.join(' ');
 assert.match(pro,/À 03 h 17.*mise à jour/);
 const journal=logFor('journal-securite');
 assert.match(journal.lines.join(' '),/03 h 17.*03 h 20.*03 h 28.*03 h 43/);
 assert.match(journal.footer,/Onze minutes/);
 assert.match(logFor('autorisation-kessler').lines.join(' '),/17\/11\/2189, 03 h 14/);
 assert.doesNotMatch(PREQUEL.flatMap(p=>p.paragraphs).join(' '),/Kessler|Gabrielle.{0,30}est GAB-1|Carla.{0,30}est CAR-14/);
});
