import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../../dist/game-logic.js';
import {createM03Mission} from '../../dist/m03-mission.js';
import {reconstructionOpening as layout} from '../../dist/m03-reconstruction-layout.js';
import {sectorTraversal,sectorObstacles} from '../../dist/m03-reconstruction-sector.js';

const meta=JSON.parse(readFileSync(process.argv[2],'utf8'));
const traversal=sectorTraversal(meta),base=sectorObstacles(meta);
for (const hero of ['ghju','lylu']){
  const game=new ArenaGame(base,()=>.5,traversal,hero);
  const mission=createM03Mission({game,characterId:hero,layout,base});
  mission.start();
  function walk(x,z){
    for(let i=0;i<3200;i++){
      const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);
      if(d<.15)return;
      game.step(1/60,{x:dx/d,z:dz/d,yaw:0,moveYaw:0});
    }
    assert.fail(hero+' bloqué avant '+[x,z]+', position '+[game.player.x,game.player.z]);
  }
  function use(id){assert.equal(mission.interact()?.id,id);}
  walk(-2.95,-18.8);use('ines');
  walk(-3.2,-23.9);walk(-8.9,-23.9);walk(-9.43,-19.4);
  walk(-13.35,-19.4);walk(-13.35,-15.27);use('alimentation');
  walk(-13.32,-15.0);use('dossier');
  walk(-13.32,-17.5);walk(-15.05,-19.4);walk(-17.40,-19.4);
  walk(-17.40,-15.1);use('kit');
  assert.equal(mission.stageId,'kit');
  assert.ok(mission.groups().annexe.deployed>0);
  console.log(hero,'rue, sas, coffret, archives et kit accessibles sans saut');
}
