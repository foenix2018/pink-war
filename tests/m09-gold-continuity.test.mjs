import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m09-layout.js';
import {createM09Mission} from '../dist/m09-mission.js';
import {linesFor} from '../dist/m09-story.js';
import {REUNION_DIALOGUE,SPHERE_DIALOGUE,SPHERE_ECHO_AT,SPHERE_EXCHANGE_DURATION} from '../dist/m09-reunion-rules.js';
const key=hero=>'pink-wars-m09-checkpoint-v1-'+hero;
function fixture(hero,stage){
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 if(stage>0)storage.setItem(key(hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),breached:stage>L.STAGE_INDEX.meeting}));
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero),calls=[];
 const mission=createM09Mission({game,characterId:hero,storage,hooks:{say:id=>calls.push(id)}});
 mission.start({resume:true});return {game,mission,calls,data};
}
function atPlayer(game,t){Object.assign(game.player,{x:t.x,z:t.z,elevation:game.surfaceHeight(t.x,t.z),grounded:true,verticalSpeed:0});}
test('Gold Master: the siblings live together; one strange sphere echo occurs in the timed film, never repeated as radio dialogue',()=>{
 const film=[...REUNION_DIALOGUE,...SPHERE_DIALOGUE].map(l=>l.text).join(' ');
 assert.doesNotMatch(film,/sept ans|Enchantée|discours/i);
 for(const hero of ['ghju','lylu']){
  const core=linesFor('core',hero).map(l=>l.text).join(' '),exit=linesFor('extraction',hero).map(l=>l.text).join(' ');
  assert.doesNotMatch(core,/Sept ans|Tu m’as encore retrouvée|Comme toujours/i);
  assert.doesNotMatch(exit,/jamais vu/i);
  assert.doesNotMatch(core+exit,/Gabrielle|Carla|berceuse/);
 }
 assert.deepEqual(SPHERE_DIALOGUE.slice(2).map(l=>l.text),['Tu m’as encore retrouvée.','Comme toujours.']);
 assert.ok(SPHERE_DIALOGUE[2].at>SPHERE_ECHO_AT && SPHERE_DIALOGUE.at(-1).until<SPHERE_EXCHANGE_DURATION);
});
for(const hero of ['ghju','lylu'])test(hero+' checkpoints resume the active mission facts and avoid replaying the opening or the sphere echo',()=>{
 const expected={access:'intro',research:'approach-resume',pavilion:'approach-resume',bridge:'approach-resume',meeting:'approach-resume',
   core:'reunion-resume',control:'control-resume',liberation:'liberation-resume',extraction:'extraction-resume'};
 for(const [id,cue] of Object.entries(expected)){
  const stage=L.STAGE_INDEX[id],{mission,calls}=fixture(hero,stage);
  assert.deepEqual(calls,[cue],id);assert.equal(mission.stage,stage);
  assert.ok(linesFor(cue,hero).length,id);
  mission.restoreCheckpoint();assert.deepEqual(calls,[cue,cue],id+' retry');
  assert.equal(mission.stage,stage);
 }
});
for(const hero of ['ghju','lylu'])test(hero+' hold speaks once when it begins, completion states are distinct, nine objectives intact',()=>{
 for(const id of ['control','extraction']){
  const stage=L.STAGE_INDEX[id],{game,mission,calls}=fixture(hero,stage);
  calls.length=0;atPlayer(game,L.INTERACTIONS[stage]);mission.update(.01);game.enemies=[];mission.update(.01);
  if(!mission.hold){assert.equal(mission.interact()?.id,id);}
  assert.ok(mission.hold);assert.equal(calls.filter(x=>x===id).length,1);
  game.time+=mission.hold.remaining+.01;mission.update(.01);
  assert.equal(mission.stage,stage+1);assert.equal(calls.filter(x=>x===id).length,1);
  if(id==='control')assert.ok(calls.includes('control-complete'));
  else{assert.equal(mission.completed,true);assert.equal(mission.done.length,9);assert.ok(calls.includes('fin'));}
 }
});
test('N08 written and SMS recap lead to the operational junction, not a missing sibling',async()=>{
 const {missionDebriefCopy}=await import('../dist/mission-debrief-copy.js'),{smsThread}=await import('../dist/mission-sms-script.js');
 for(const [characterId,other] of [['ghju','LYLU'],['lylu','GHJU']]){
  const written=missionDebriefCopy(8,{characterId}).next,thread=smsThread(8,{characterId}).map(l=>l.text).join(' ');
  for(const s of [written,thread]){assert.match(s,new RegExp('confirmé la liaison avec '+other));assert.match(s,/Sables muets.*jonction/i);assert.doesNotMatch(s,/retrouver|perdu/i);}
 }
});
