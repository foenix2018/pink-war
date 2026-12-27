import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
import {readJanusCheckpoint,writeJanusCheckpoint,validJanusCheckpoint} from '../dist/m04bis-checkpoint.js';
import {rearmRelay} from './m04-rearm.mjs';

const base = {version:1,hero:'ghju',stage:'relais',opened:['sas'],done:['poste','scanner'],reads:[],kit:null};
for (const [hero,id,sector] of [['ghju','relais-ouest','hangar'],['lylu','relais-est','atelier']]) {
 test(hero+' retains voltage, not power, when reloading before rearming '+id,()=>{
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
  const power={},progress={};
  const mission=createM04Mission({game,characterId:hero,hooks:{
    setPower:(k,v)=>power[k]=v,progress:(k,v)=>progress[k]=v
  }});
  mission.start();
  assert.ok(mission.restoreCheckpoint({...base,hero}));
  const {x,z,y}=L.INTERACTIONS.find(i=>i.id===id);
  const approach=()=>Object.assign(game.player,{x,z,elevation:y||0});
  approach();
  assert.equal(mission.interact()?.id,id);
  assert.equal(mission.exportCheckpoint(),null);
  for(let second=1;second<=L.HOLDS[id];second++){game.time++;mission.update();}
  mission.update();
  assert.deepEqual(mission.repaired,[id]);
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.ok(writeJanusCheckpoint(storage,hero,mission.exportCheckpoint()));
  mission.start();
  assert.deepEqual(mission.repaired,[]);
  assert.ok(mission.restoreCheckpoint(readJanusCheckpoint(storage,hero),{recover:true}));
  assert.deepEqual(mission.repaired,[id]);
  assert.equal(progress[id],1);
  assert.equal(power[id],false);
  assert.ok(mission.restoreCheckpoint());
  approach();
  mission.update();
  assert.equal(mission.groups()[sector],undefined);
  rearmRelay(mission,id);
  assert.equal(power[id],true);
  assert.deepEqual(mission.repaired,[]);
  assert.equal(mission.exportCheckpoint().repaired,undefined);
 });
}
test('legacy saves keep their shape and invalid repair states are rejected',()=>{
 const validate=extra=>validJanusCheckpoint({...base,...extra},base.hero);
 assert.ok(validate({}));
 assert.equal(validate({}).repaired,undefined);
 for(const repaired of [null,'relais-est',['scanner'],['relais-est','relais-ouest','relais-est']])
   assert.equal(validate({repaired}),null);
 assert.equal(validate({stage:'cour',repaired:['relais-est']}),null);
 assert.equal(validate({done:[...base.done,'relais-est'],repaired:['relais-est']}),null);
 assert.deepEqual(validate({repaired:['relais-est','relais-ouest']}).repaired,['relais-est','relais-ouest']);
});
