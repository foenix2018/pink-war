import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {automaticStage,playerInStageZone,stageCycleSeconds} from '../dist/campaign-zone-progression.js';

for(const n of [9,10,11,12,13,14,15,16,17,18,20]){
 const code='m'+String(n).padStart(2,'0');
 const L=await import('../dist/'+code+'-layout.js');
 const create=(await import('../dist/'+code+'-mission.js'))['createM'+String(n).padStart(2,'0')+'Mission'];
 test('N'+n+' arms encounters in the zone and completes automatic stages without interacting',()=>{
  const game=new ArenaGame([],()=>.5,{...L.createTraversal(),navigation:null},'ghju');
  game.replaceObstacles=colliders=>{game.obstacles=colliders;};
  for(const [stage,it] of L.INTERACTIONS.entries()){
   // Boss annexes have a physical entry/return and dedicated integration tests.
   if(!automaticStage(n,it.id)||n===10&&it.id==='extraction'||n===15&&it.id==='wave-b')continue;
   const saved={version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(a=>a.id),reads:[],quietIndex:2};
   const storage={getItem:()=>JSON.stringify(saved),setItem(){},removeItem(){}};
   const m=create({game,storage,campaign:true});m.start({resume:true});
   const expected=L.ENCOUNTERS[it.id]?.length??0;
   assert.equal(m.stageId,it.id);
   assert.equal(m.alive(it.id),0,'no early spawn');
   const place=(dx,y)=>Object.assign(game.player,{x:it.x+dx,z:it.z,elevation:it.y+y,grounded:true});
   place(0,3.8);m.update();assert.equal(m.alive(it.id),0);
   place(25,0);m.update();assert.equal(m.stageId,it.id);
   place(0,0);m.update();
   if(expected){
    assert.equal(m.alive(it.id),expected,'first squad spawns only on arrival: '+it.id);
    place(25,0);m.update();assert.equal(m.alive(it.id),expected,'leaving neither resets nor re-arms a fight');
    assert.equal(m.stageId,it.id);
    game.enemies=[];
    m.update();
   }
   if(L.HOLDS[it.id]){
    game.time+=stageCycleSeconds(n,it.id,L.HOLDS[it.id])+.01;m.update();
    if(L.REINFORCEMENTS?.[it.id]?.length)assert.equal(m.alive(it.id),L.REINFORCEMENTS[it.id].length);
    game.enemies=[];m.update();
   }
   assert.ok(m.done.includes(it.id),it.id);
   assert.equal(m.stage,stage+1);
  }
 });
}
test('spatial activation cannot cross floors; the final consent and power cut remain deliberate',()=>{
 assert.equal(playerInStageZone({x:1,z:0,elevation:4},{x:0,z:0,y:0}),false);
 for(const id of ['s1-1','s2-0','s4-1','s6-2','truth','s7-2'])assert.equal(automaticStage(20,id),false,id);
 assert.equal(automaticStage(20,'s8-0'),true);
 assert.equal(automaticStage(20,'extract'),true);
});
