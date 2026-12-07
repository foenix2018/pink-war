import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';

for(const [chapter,hero] of [[15,'ghju'],[16,'lylu'],[17,'ghju'],[18,'lylu']]){
 test(`N${chapter} : le briefing reste à l’arrivée et ne se rejoue pas au point de contrôle (${hero})`,async()=>{
  const L=await import(`../dist/m${chapter}-layout.js`);
  const {[ `createM${chapter}Mission` ]:create}=await import(`../dist/m${chapter}-mission.js`);
  const key=`pink-wars-m${chapter}-checkpoint-v1-${hero}`,stages=[],calls=[],data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
  const mission=create({game,characterId:hero,campaign:true,storage,hooks:{say:id=>calls.push(id),stage:(_i,s)=>stages.push(s.id)}});
  mission.start();
  assert.deepEqual(calls.splice(0),['intro']);
  mission.start({resume:true});
  assert.equal(mission.stage,0);assert.deepEqual(calls.splice(0),['intro']);
  const landmark=L.INTERACTIONS.findIndex(s=>s.id==='truth');
  assert.ok(landmark>0&&landmark+1<L.INTERACTIONS.length);
  for(const stage of [1,landmark,landmark+1,L.INTERACTIONS.length-1]){
   const done=L.INTERACTIONS.slice(0,stage).map(s=>s.id);
   data.set(key,JSON.stringify({version:1,stage,done,reads:[]}));
   mission.start({resume:true});
   const expected=L.INTERACTIONS[stage].id;
   assert.equal(mission.stageId,expected);assert.equal(stages.at(-1),expected);
   assert.deepEqual(mission.done,done);
   assert.deepEqual(calls,[]);
   assert.equal(mission.hold,null);
   mission.restoreCheckpoint();
   assert.equal(mission.stageId,expected);
   assert.deepEqual(calls,[]);
   assert.deepEqual(JSON.parse(data.get(key)),{version:1,stage,done,reads:[]});
  }
 });
}
