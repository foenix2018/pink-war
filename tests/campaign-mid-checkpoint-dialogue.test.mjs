import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';

const scenarios=[
 [11,'ghju',true,'v1','barrage'],
 [12,'lylu',true,'v1','assaut'],
 [13,'ghju',true,'v3','truth-data'],
 [13,'lylu',false,'v3','truth-data'],
 [14,'lylu',true,'v1','arena'],
 [14,'ghju',false,'v1','arena'],
];

for(const [chapter,hero,campaign,slot,objective] of scenarios){
 test(`N${chapter} ${campaign?'campagne':'aperçu'} : reprise à ${objective} sans le briefing d’arrivée`,async()=>{
  const L=await import(`../dist/m${chapter}-layout.js`);
  const {[ `createM${chapter}Mission` ]:create}=await import(`../dist/m${chapter}-mission.js`);
  const stage=L.INTERACTIONS.findIndex(s=>s.id===objective);
  assert.ok(stage>0);
  const key=`pink-wars-${campaign?'':'preview-'}m${chapter}-checkpoint-${slot}-${hero}`;
  const data=new Map(),calls=[],stages=[];
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
  const mission=create({game,characterId:hero,campaign,storage,hooks:{say:id=>calls.push(id),stage:(_i,s)=>stages.push(s.id)}});

  mission.start();
  assert.equal(mission.stage,0);
  assert.deepEqual(calls.splice(0),['intro']);
  assert.ok(data.has(key));
  const done=L.INTERACTIONS.slice(0,stage).map(s=>s.id);
  const saved={version:1,stage,done};
  data.set(key,JSON.stringify(saved));
  mission.start({resume:true});
  assert.equal(mission.stageId,objective);
  assert.equal(stages.at(-1),objective);
  assert.deepEqual(mission.done,done);
  assert.deepEqual(calls,[]);
  assert.equal(mission.hold,null);
  mission.restoreCheckpoint();
  assert.equal(mission.stageId,objective);
  assert.deepEqual(calls,[]);
  assert.deepEqual(JSON.parse(data.get(key)),saved);
 });
}
