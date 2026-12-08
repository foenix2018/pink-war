import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../../dist/game-logic.js';
import {createM03Mission} from '../../dist/m03-mission.js';
import {reconstructionOpening as layout} from '../../dist/m03-reconstruction-layout.js';
import {sectorTraversal,sectorObstacles} from '../../dist/m03-reconstruction-sector.js';

const [opening,logistics,middle,last]=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,'utf8')));
const traversal=sectorTraversal(),base=sectorObstacles({bundles:{...opening.bundles,...logistics.bundles,...middle.bundles,...last.bundles}});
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
  const saved=mission.exportCheckpoint();assert.ok(mission.loadCheckpoint(saved));assert.equal(mission.stageId,'detenus');
  assert.ok(mission.done.includes('cellules')&&mission.done.includes('verin'));
  
  walk(34.15,-19.4);eliminateQA('detention');
  walk(40.9,-19.4);walk(41,-15.58);use('cellule');
  assert.equal(mission.stageId,'escorte');assert.ok(mission.opened.includes('cellule'));
  // Suivre le volume réel du véhicule sans le toucher, en neutralisant les vagues pour mesurer le parcours.
  for(let i=0;i<4200&&mission.stageId==='escorte';i++){
    game.enemies.length=0;const v=mission.van;
    Object.assign(game.player,{x:v.x+3.45,z:v.z+4.0,elevation:0});
    game.step(1/60,{});mission.update(1/60);
  }
  assert.equal(mission.stageId,'a3',JSON.stringify(mission.van));
  game.enemies.length=0;
  walk(8.7,-72.8);walk(9.78,-73.75);walk(9.76,-79.75);walk(10.3,-81.15);
  assert.ok(game.player.elevation>3.37,'A3 accessible à pied');
  walk(12.0,-81.6);walk(12.38,-82.49);use('relais');
  game.enemies.length=0;walk(12.36,-81.84);game.enemies.length=0;use('balise');
  function hold(name,seconds){
    assert.equal(mission.hold?.name,name);
    assert.equal(mission.hold.total,seconds);
    for(let i=0;i<Math.ceil((seconds+.2)*30);i++){
      game.enemies.length=0;game.step(1/30,{});mission.update(1/30);
    }
    assert.ok(mission.done.includes(name));
  }
  hold('balise',22);
  walk(9.9,-81.10);walk(9.77,-73.63);walk(8.7,-73.6);
  walk(8.7,-67.8);walk(-11,-67.8);walk(-13.95,-71.79);walk(-20.67,-71.79);game.enemies.length=0;use('transfo');
  hold('transfo',28);
  walk(-12.4,-71.79);walk(-10.2,-74.7);walk(-9.65,-84.20);
  walk(-14.55,-84.2);eliminateQA('usine');
  walk(-42.12,-83.9);use('chaine');
  walk(-9.65,-84.16);walk(-9.65,-73.25);walk(-7.65,-73.25);walk(-7.65,-67.8);walk(5.5,-67.8);walk(5.5,-76.25);use('barriere');
  hold('barriere',30);
  assert.ok(mission.opened.includes('barriere'));
  assert.ok(['escorte2','echangeur'].includes(mission.stageId));
  function follow(until){
    for(let i=0;i<6500&&mission.stageId!==until;i++){
      game.enemies.length=0;const v=mission.van;
      Object.assign(game.player,{x:v.x+3.45,z:v.z+4.0,elevation:0});
      game.step(1/60,{});mission.update(1/60);
    }
    assert.equal(mission.stageId,until,JSON.stringify(mission.van));
  }
  follow('echangeur');
  walk(3.0,-116.7);walk(-13.7,-116.7);walk(-15.1,-124.18);game.enemies.length=0;use('treuil');
  hold('treuil',30);assert.ok(mission.opened.includes('remorque'));
  follow('arrimage');
  walk(-2.20,-160.9);game.enemies.length=0;use('arrimage');
  hold('arrimage',45);
  game.enemies.length=0;mission.update(1/60);assert.equal(mission.stageId,'regulation');
  walk(.35,-164.6);walk(.35,-170.32);
  assert.ok(game.player.elevation>.93,'accès au quai par le plan incliné');
  walk(.45,-189.82);walk(5.52,-189.82);use('regulation');
  assert.ok(mission.completed);assert.ok(mission.reads.includes('regulation'));
  console.log(hero+': parcours reconstitué terminé, registre lu, 22/28/30/30/45 et escorte vérifiés.');
}
