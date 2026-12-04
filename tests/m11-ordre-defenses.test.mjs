import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCampaignOrdreDefenses} from '../dist/campaign-ordre-defenses.js';
import {M11_ORDRE_DEFENSES} from '../dist/m11-ordre-defense-layout.js';
import {createTraversal,buildCollisions} from '../dist/m11-layout.js';
const setup=()=>{
 const traversal=createTraversal(),game=new ArenaGame(buildCollisions(),()=>.5,traversal);
 game.nextWave=Infinity;game.toSpawn=0;game.state='playing';
 const scene=new T.Scene(),rig=createCampaignOrdreDefenses(T,scene,M11_ORDRE_DEFENSES);
 game.campaignPropTarget=(a,b,t)=>rig.findHit(a,b,t);
 game.onCampaignPropImpact=x=>rig.impact(x,game);
 return{game,rig,traversal};
};

test('campaign hits use normal projectile travel and an intervening wall wins',()=>{
 const {game,rig,traversal}=setup();
 for(const x of M11_ORDRE_DEFENSES)assert.equal(traversal.height(x.x,x.z),x.y);
 const v=M11_ORDRE_DEFENSES[1],bullet=()=>game.bullets.push({id:game.nextId++,x:v.x+2,y:v.y+1.12,z:v.z,vx:-330,vy:0,vz:0,damage:45,life:1,hostile:false,weapon:'r9'});
 const wall={x:v.x+1,z:v.z,y:v.y,hx:.12,hz:1,height:2};
 game.obstacles=[wall];bullet();game.step(1/60,{});
 assert.equal(rig.snapshot().camera.health,2);
 game.obstacles=[];bullet();game.step(1/60,{});
 assert.equal(rig.snapshot().camera.health,1);
 bullet();game.step(1/60,{});assert.equal(rig.snapshot().camera.active,false);
 assert.equal(rig.snapshot().dome.active,true);
 assert.ok(rig.snapshot().network.batches>10);
 rig.dispose();
});

test('both cameras going dark cancels the telegraph, and the terminal also cuts the network',()=>{
 const {game,rig}=setup();
 game.obstacles=[];const a=M11_ORDRE_DEFENSES[0];Object.assign(game.player,{x:a.x+1,z:a.z,elevation:12,hp:100});
 rig.setPhase({active:true});rig.update(game);
 assert.equal(rig.snapshot().network.charging,true);
 game.time=1.5;rig.update(game);
 assert.ok(game.player.hp<100);
 for(const id of ['camera','dome']){
  const p=M11_ORDRE_DEFENSES.find(p=>p.id===id);
  for(let i=0;i<2;i++)rig.impact(rig.findHit({x:p.x+.9,y:13,z:p.z},{x:p.x,y:13,z:p.z}),game);
 }
 game.time=5;rig.update(game);assert.equal(rig.snapshot().network.detected,false);
 assert.equal(rig.snapshot().turret.active,true);assert.equal(rig.snapshot().network.charging,false);
 rig.reset();rig.setPhase({active:true,neutralized:true});rig.update(game);
 assert.equal(rig.snapshot().network.locked,true);
 assert.equal(rig.snapshot().network.charging,false);
 assert.equal(rig.snapshot().camera.health,2);
 rig.dispose();
});
