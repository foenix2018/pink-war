import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m12-layout.js';
import {createM12Mission} from '../dist/m12-mission.js';

for(const hero of ['ghju','lylu'])test('N12 '+hero+' activates the generators, retains Resonance through the assault, and completes evacuation',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero);
 const resonance=[],briefing=[];let finish=0;
 const options={game,characterId:hero,storage,hooks:{resonance:value=>resonance.push(value),say:id=>briefing.push(id),finish:()=>finish++}};
 let m=createM12Mission(options);m.start();
 const enter=stage=>{
  Object.assign(game.player,{x:stage.x,z:stage.z,elevation:stage.y,grounded:true});
  m.update();
  if(stage.id==='gen-a'){
   assert.ok(m.interact(),'repair starts under fire');const remaining=m.hold.remaining;
   game.player.x+=9;game.time+=3;m.update();assert.equal(m.hold.remaining,remaining);
   game.player.x=stage.x;game.enemies=[];return;
  }
  game.enemies=[];
  if(automaticStage(12,stage.id))m.update();
  else assert.ok(m.interact(),stage.id);
 };
 for(const [index,stage] of INTERACTIONS.entries()){
  assert.equal(m.stageId,stage.id);
  if(stage.id==='gen-c'){
   m=createM12Mission(options);m.start({resume:true});
   assert.equal(m.stageId,'gen-c');
   assert.ok(m.done.includes('gen-a')&&m.done.includes('gen-b'));
  }
  enter(stage);
  if(stage.id==='resonance'||stage.id==='assaut')assert.equal(m.resonance,true);
  for(let pass=0;pass<4&&m.stageId===stage.id;pass++){
   game.time+=100;game.enemies=[];m.update();
  }
  assert.equal(m.stage,index+1,stage.id);
  if(stage.id==='assaut')assert.equal(m.resonance,false);
 }
 assert.equal(finish,1);
 assert.ok(m.completed);
 assert.ok(briefing.indexOf('memory')>briefing.indexOf('assaut'));
 assert.ok(briefing.indexOf('fin')>briefing.indexOf('extraction'));
 assert.deepEqual(resonance,[true,false]);
});
