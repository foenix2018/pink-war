import test from 'node:test';
import assert from 'node:assert/strict';
import { CampaignLevel1 } from '../dist/campaign-level1.js';
import { createLevel1Obstacles } from '../dist/level1-layout.js';

function setup(x,z){
 const g=new CampaignLevel1(createLevel1Obstacles(),()=>.5);
 g.enemies=[];g.toSpawn=0;g.openingSpawned=8;g.kills=16;g.setStage('investigation');
 Object.assign(g.player,{x,z,elevation:0,grounded:true});
 return g;
}
function walk(g,{until,input={},steps=900,maxDelta=.08}){
 const p=g.player;
 for(let i=0;i<steps&&!until(p);i++){
  const y=p.elevation;
  g.step(.025,{yaw:0,...input});
  assert.ok(p.grounded,'the player must not fall through the route');
  assert.ok(Math.abs(y-p.elevation)<maxDelta,'no abrupt height change');
 }
 assert.ok(until(p),'did not reach the next part of the route');
}
test('Vesper relay height is reached by walking up and back down the stairs with campaign collision',()=>{
 const g=setup(18,-16.9);
 walk(g,{input:{z:-1},until:p=>p.z<=-42,maxDelta:.22});
 assert.ok(Math.abs(g.player.elevation-4.8)<.001);
 walk(g,{input:{z:1},until:p=>p.z>=-17,maxDelta:.22});
 assert.equal(g.player.elevation,0);
});
test('Vesper relay lift connects street, platform, bridge and street continuously',()=>{
 const g=setup(29,-41.85);
 walk(g,{input:{z:-1},until:p=>p.z<=-44,steps:100});
 assert.equal(g.player.onLift,'l1-lift');
 walk(g,{until:p=>p.elevation>=4.798,steps:440});
 walk(g,{input:{x:-1},until:p=>p.x<=24.8,steps:155});
 assert.equal(g.player.onLift,null);
 assert.equal(g.player.elevation,4.8);
 walk(g,{input:{x:1},until:p=>p.onLift==='l1-lift',steps:270});
 walk(g,{until:p=>p.elevation<.02,steps:850});
 walk(g,{input:{z:1},until:p=>p.z>-41.9,steps:230});
 assert.equal(g.player.elevation,0);
 assert.equal(g.player.onLift,null);
});
