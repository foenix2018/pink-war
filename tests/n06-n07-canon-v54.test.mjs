import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as S6 from '../dist/m06-story.js';
import * as S7 from '../dist/m07-story.js';
import * as L6 from '../dist/m06-layout.js';
import * as L7 from '../dist/m07-layout.js';
import {briefingFor,refugeBriefingFor} from '../dist/mission-briefing.js';
import {smsThread} from '../dist/mission-sms-script.js';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';
import {ENQUETES} from '../dist/investigation-data.js';
import {noxRadioLines,withNoxRadio} from '../dist/nox-radio.js';
import {voiceKey,voiceSentences} from '../dist/nox-voice.js';
import {NOX_CLIPS} from '../dist/nox-voice-clips.js';
import {recordHideoutArrival,readHideoutProfile} from '../dist/hideout-state.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const heroes=['ghju','lylu'];
test('Gold Master designation identifies the actual N6 prototype; the common SY-05 form is unchanged',()=>{
 assert.match(read('docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md'),/N-08\*\*, une unité qui apprend/);
 assert.match(read('docs/pink-wars/SY05_N08_REVIEW.md'),/Identifiant canonique du jeu : SY-05 \(form synth\)/);
 const a=L6.ENCOUNTERS.n08.units[0],b=L7.ENCOUNTERS.n08.units[0];
 assert.equal(a.form,'synth');assert.equal(b.form,'synth');assert.equal(a.name,S6.SPEAKERS.n08.name);assert.match(a.name,/^N-08/);assert.match(b.name,/^SY-05/);
 assert.match(L6.STAGES.find(x=>x.id==='coeur').label,/N-08/);assert.match(read('dist/m06-mission.js'),/notice\('N-08 · COMPORTEMENT ENREGISTRÉ/);
 assert.match(read('dist/niveau6.html'),/cœur de N-08/);
});
test('same name in briefing, both hero dialogues, archive, investigation, SMS and written debrief',()=>{
 for(const c of heroes){
  const brief=briefingFor(6,c);assert.match(brief.text,/N-08, unité expérimentale de type SY-05/);assert.match(brief.objectives.at(-1).title,/N-08/);assert.equal(refugeBriefingFor({level:6,beat:'chapter'},c).text,brief.text);
  assert.match(S6.linesFor('kim',c)[0].text,/N-08, le prototype SY-05/);
  assert.equal(S6.linesFor('n08',c)[0].speaker.name,L6.ENCOUNTERS.n08.units[0].name);
  const journal=S6.logFor('journal-n08',c);assert.match(journal.title,/N-08 \(TYPE SY-05\)/);assert.match(journal.lines.at(-1),/N-08 : châssis expérimental SY-05 neutralisé.*transmis à toutes les unités SY-05/);
  assert.match(S6.ENDING.text[c],/N-08.*SY-05/);assert.match(missionDebriefCopy(6,{characterId:c}).learned,/N-08.*SY-05/);
  const thread=smsThread(6,{characterId:c,noxFound:true});assert.match(thread[2].text,/N-08/);assert.match(thread[3].text,/SY-05/);assert.ok(thread.some(x=>x.text.includes('plan d’assemblage')));
 }
 assert.match(ENQUETES['ch6-coeur'].clues.lecons.text,/N-08, unité expérimentale de type SY-05/);
 assert.deepEqual(ENQUETES['ch6-coeur'].clues.lecons.sources,['journal-n08']);
});
test('N7 acknowledges inherited learning without resurrecting the boss or revealing the sisters',()=>{
 for(const hero of heroes){
  const base=S7.linesFor('n08',hero);assert.match(base[0].text,/MODÈLE N-08 REÇU/);assert.equal(base.length,1);
  for(const status of [{found:true,phase:'wreck'},{found:true,phase:'mid'},{found:true,phase:'almost'},{found:true,repaired:true}]){
   const extra=noxRadioLines({chapter:7,id:'n08',hero,status,rng:()=>0});assert.equal(extra.length,2);assert.equal(extra[0].who,'nox');assert.equal(extra[1].who,hero==='ghju'?'gaby':'cara');assert.match(extra[1].text,/châssis de la fonderie est détruit/);
   // All existing NOX speech keys still resolve; the new reply is a companion, not synthetic speech for NOX.
   for(const phrase of voiceSentences(extra[0].text))assert.ok(NOX_CLIPS.has(voiceKey(phrase)),phrase);
   assert.doesNotMatch(JSON.stringify([...base,...extra]),/Gabrielle|Carla|sœurs/);
   const withNox=withNoxRadio(7,S7.linesFor,{status:()=>status,rng:()=>0})('n08',hero);assert.deepEqual(withNox,[...base,...extra]);
  }
  assert.deepEqual(noxRadioLines({chapter:7,id:'n08',hero,status:null}),[]);
 }
});
test('NOX recovery is recorded only on completed N6 with the actual recovered pieces',()=>{
 const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
 for(const c of heroes){
  for(const [completed,noxFound,expected] of [[false,true,false],[true,false,false],[true,true,true]]){
   const storage=store();recordHideoutArrival({characterId:c,level:6,completed,noxFound,storage});assert.equal(!!readHideoutProfile(c,storage).nox.found,expected);
  }
 }
});

test('current N7 mission emits one NOX exchange through repeated adaptations while all short warnings remain', async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {createM07Mission,PORTAL_CHARGE,ADAPT_EVERY}=await import('../dist/m07-mission.js');
 const {M07_ENTRY_SENSORS,M07_SENSOR_DELAY}=await import('../dist/m07-entry-sensor-plan.js');
 const traversal=L7.createTraversal(),g=new ArenaGame(L7.buildCollisions(),()=>.5,traversal,'ghju');
 g.reset('ghju');const said=[],notices=[];const m=createM07Mission({game:g,hooks:{say:k=>said.push(k),notice:t=>notices.push(t)}});m.start();g.invulnerable=1e9;
 const go=(x,z,y=g.surfaceHeight(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});g.step(.016,{});m.update(.016);};
 const use=id=>{const p=L7.INTERACTIONS.find(i=>i.id===id);go(p.x,p.z,p.y??g.surfaceHeight(p.x,p.z));assert.equal(m.interact()?.id,id,id);};
 const clear=()=>{g.enemies.length=0;m.update(.016);};
 const advance=seconds=>{for(let elapsed=0;elapsed<seconds;elapsed+=.5){g.time+=Math.min(.5,seconds-elapsed);clear();}};
 const sensor=M07_ENTRY_SENSORS[0];go(sensor.x,sensor.z,L7.walkHeight(sensor.x,sensor.z));assert.equal(m.stageId,'sousbois');assert.ok(m.pending.includes('sousbois'));advance(M07_SENSOR_DELAY+.1);
 go(-36,6);clear();use('treuil');advance(L7.HOLDS.treuil+.5);assert.equal(m.stageId,'ruines');
 go(4,-20);clear();advance(PORTAL_CHARGE+.5);use('vanne');assert.equal(m.stageId,'cascade');clear();
 go(27,-66);go(30,-78);assert.equal(m.stageId,'grotte');clear();use('turbine');advance(L7.HOLDS.turbine+.5);assert.equal(m.stageId,'centre');clear();
 use('doc-journal');use('doc-dossier');assert.equal(m.stageId,'cour');use('liaison');g.time+=L7.HOLDS.liaison+.1;m.update();assert.ok(m.n08);
 for(let i=0;i<4;i++){g.time+=ADAPT_EVERY+.1;m.update();}
 assert.equal(m.n08.adaptations,4);assert.equal(said.filter(x=>x==='n08').length,1);assert.equal(notices.filter(x=>x.startsWith('SY-05 · COMPORTEMENT ENREGISTRÉ')).length,4);
 clear();assert.equal(m.stageId,'sortie');go(L7.EXIT.x,L7.EXIT.z);assert.equal(m.completed,true);
});
