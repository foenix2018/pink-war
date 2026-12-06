import {automaticStage} from '../dist/campaign-zone-progression.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {FAREWELL_DURATION} from '../dist/m20-farewell-rules.js';

for(let level=10;level<=20;level++){
 const id='m'+level;
 const layout=await import('../dist/'+id+'-layout.js');
 const create=(await import('../dist/'+id+'-mission.js'))['createM'+level+'Mission'];
 test('N'+level+' · les commandes lancées terminent leur cycle hors de portée',()=>{
  const game=new ArenaGame([],()=>.5,null,'ghju');
  game.traversal=layout.createTraversal();
  // Mission state-machine test: keep real collisions but skip recalculating the AI navigation grid each cycle.
  game.replaceObstacles=obstacles=>{game.obstacles=obstacles;};
  for(const [command,duration] of Object.entries(layout.HOLDS)){
   if(automaticStage(level,command))continue;
   const stage=layout.INTERACTIONS.findIndex(s=>s.id===command);
   assert.ok(stage>=0,command);
   const saved={version:1,stage,done:layout.INTERACTIONS.slice(0,stage).map(s=>s.id),reads:[],quietIndex:2};
   const storage={getItem:()=>JSON.stringify(saved),setItem:()=>{},removeItem:()=>{}};
   const mission=create({game,storage,campaign:true});
   const pos=layout.INTERACTIONS[stage];
   const station=level>=16?layout.objectiveStations().find(s=>s.id===command):null;
   mission.start({resume:true});
   assert.equal(mission.stageId,command);
   game.enemies=[];
   // Hors de portée, aucune commande ne se lance à distance.
   const leave=()=>Object.assign(game.player,{x:pos.x+23,z:pos.z-18,elevation:pos.y+3});
   leave();
   assert.equal(mission.interact(),null,command);
   assert.equal(mission.hold,null);
   Object.assign(game.player,station?{...station.face,elevation:station.y}:{x:pos.x,z:pos.z,elevation:pos.y});
   if(level!==19){mission.update();game.enemies=[];}
   assert.equal(mission.interact()?.id,command);
   const start=game.time;
   assert.equal(mission.hold.remaining,duration);
   assert.equal(mission.interact(),null,'activation unique');
   leave();
   game.time=start+.1;mission.update();
   assert.equal(mission.hold?.name,command);
   assert.ok(Math.abs(mission.hold.remaining-(duration-.1))<1e-8);
   assert.ok(!mission.done.includes(command));
   game.time=start+duration+.01;mission.update();
   const count=layout.REINFORCEMENTS?.[command]?.length??(level===12?({assaut:3,breche:2}[command]??0):0);
   if(count){
    assert.equal(mission.alive(command),count,'les renforts arrivent même si on s’éloigne');
    assert.equal(mission.hold.remaining,0,'le temps ne repart pas pendant le combat');
    assert.ok(!mission.done.includes(command),'le combat reste requis');
    game.enemies=[];
    mission.update();
   }
   if(level===20&&command==='s7-2'){
    assert.equal(mission.farewell.active,true);
    assert.ok(!mission.opened.includes('gate-exit'));
    game.time+=FAREWELL_DURATION-.1;mission.update();
    assert.equal(mission.farewell.active,true);
    game.time+=.2;mission.update();
    assert.equal(mission.inSilence,true);
    assert.ok(mission.opened.includes('gate-exit'));
   }
   assert.equal(mission.hold,null);
   assert.ok(mission.done.includes(command),command+' doit se terminer à distance');
   assert.equal(mission.stage,stage+1);
  }
 });
}
