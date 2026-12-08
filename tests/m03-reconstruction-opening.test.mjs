import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createM03Mission} from '../dist/m03-mission.js';
import {reconstructionOpening as layout} from '../dist/m03-reconstruction-layout.js';
import * as Canon from '../dist/m03-layout.js';

test('la reconstruction conserve les étapes, les chronos et les deux parcours du moteur de mission',()=>{
  assert.deepEqual(layout.STAGES.map(s=>s.id),Canon.STAGES.map(s=>s.id));
  assert.deepEqual(layout.HOLDS,Canon.HOLDS);
  for(const [characterId,choice] of [['ghju','escort'],['lylu','proof']]){
    const game=new ArenaGame([],()=>.5,undefined,characterId);
    const power=[],dialogues=[];
    const mission=createM03Mission({game,characterId,choice,layout,hooks:{
      setPower:(zone,on)=>{if(zone==='annexe')power.push(on);},say:key=>dialogues.push(key)
    }});
    mission.start();
    assert.equal(game.player.z,layout.START.z);
    const use=(id)=>{
      const it=layout.INTERACTIONS.find(i=>i.id===id);
      Object.assign(game.player,{x:it.x,z:it.z,elevation:0,grounded:true});
      const result=mission.interact();
      assert.equal(result?.id,id);
      return result;
    };
    assert.deepEqual(power,[false]);
    use('ines'); assert.equal(mission.stageId,'alimentation');
    use('alimentation'); assert.equal(mission.stageId,'dossier');
    assert.equal(power.at(-1),true);
    mission.restoreCheckpoint(); assert.equal(mission.stageId,'dossier');
    assert.equal(power.at(-1),true);
    assert.equal(use('dossier').log,'dossier');
    use('kit'); assert.ok(mission.groups().annexe.deployed>0);
    assert.equal(mission.stageId,'kit');
    game.enemies.length=0; mission.update(1/60);
    assert.equal(mission.stageId,'atelier');
    assert.ok(dialogues.includes('ines')&&dialogues.includes('courant')&&dialogues.includes('kitOk'));
    assert.equal(mission.completed,false);
  }
  assert.notDeepEqual(layout.START,Canon.START);
  assert.deepEqual(layout.INTERACTIONS.map(i=>i.id),Canon.INTERACTIONS.map(i=>i.id));
});
