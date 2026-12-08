import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../../dist/game-logic.js';
import {createM03Mission} from '../../dist/m03-mission.js';
import {reconstructionOpening as layout} from '../../dist/m03-reconstruction-layout.js';
import {sectorTraversal,sectorObstacles} from '../../dist/m03-reconstruction-sector.js';

const [opening,logistics]=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,'utf8')));
const traversal=sectorTraversal(),base=sectorObstacles({bundles:{...opening.bundles,...logistics.bundles}});
for(const hero of ['ghju','lylu']){
  const game=new ArenaGame(base,()=>.5,traversal,hero);
  const logs=[],said=[];
  const mission=createM03Mission({game,characterId:hero,layout,base,hooks:{say:k=>said.push(k)}});
  mission.start();
  function walk(x,z){
    for(let i=0;i<3200;i++){
      const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);
      if(d<.15)return;
      game.invulnerable=1e9;
      game.step(1/60,{x:dx/d,z:dz/d,yaw:0,moveYaw:0});
      mission.update(1/60);
    }
    assert.fail(hero+' bloqué avant '+[x,z]+', position '+[game.player.x,game.player.z]+' étape '+mission.stageId);
  }
  function use(id){const result=mission.interact();assert.equal(result?.id,id);if(result.log)logs.push(result.log);}
  function eliminateQA(id){
    assert.ok(mission.groups()[id]?.deployed>0,id+' réellement créé');
    game.enemies.length=0;mission.update(1/60);
  }
  walk(-2.95,-18.8);use('ines');
  walk(-3.2,-23.9);walk(-8.9,-23.9);walk(-9.43,-19.4);
  walk(-13.35,-19.4);walk(-13.35,-15.27);use('alimentation');
  walk(-13.32,-15);use('dossier');
  walk(-13.32,-17.5);walk(-15.05,-19.4);walk(-17.40,-19.4);
  walk(-17.40,-15.1);use('kit');eliminateQA('annexe');
  walk(-17.4,-19.4);walk(-8.9,-19.4);walk(-8.2,-23.9);
  walk(-3.2,-23.9);walk(-2.8,-19.4);walk(15.85,-19.4);
  assert.equal(mission.stageId,'atelier');assert.ok(said.includes('atelier'));
  walk(15.66,-17.37);use('manifeste');
  assert.equal(mission.stageId,'verin');
  // Simulate clearing the encounters; route and interact use the real ArenaGame, not teleports.
  eliminateQA('atelier');
  walk(15.66,-19.4);walk(26.55,-18.90);use('verin');
  assert.equal(mission.stageId,'depot');
  walk(22.40,-19.4);walk(8.7,-19.4);walk(8.7,-32.1);walk(15.5,-32.1);
  assert.ok(said.includes('depot'));eliminateQA('depot');
  walk(33.83,-32.1);walk(33.86,-33.89);use('cellules');
  assert.equal(mission.stageId,'detenus');
  assert.deepEqual(logs,['dossier','manifeste']);
  assert.ok(mission.done.includes('cellules')&&mission.done.includes('verin'));
  assert.ok(mission.pending.includes('depot2'));
  mission.restoreCheckpoint();assert.equal(mission.stageId,'detenus');
  assert.ok(mission.done.includes('cellules')&&mission.done.includes('verin'));
  console.log(hero+': avenue → annexe → atelier → dépôt, sans saut ; manifeste, vérin, cellules et reprise.');
}
