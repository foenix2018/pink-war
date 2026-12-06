import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCampaignOrdreDefenses} from '../dist/campaign-ordre-defenses.js';
import {COLLISIONS,createTraversal} from '../dist/m19bis-layout.js';
import {createSentinelHall,SENTINEL_HALL as P,HALL_DEFENSES,sentinelNear} from '../dist/m19bis-sentinel-plan.js';
function setup(){
 const hall=createSentinelHall(),scene=new T.Scene(),network=createCampaignOrdreDefenses(T,scene,HALL_DEFENSES);
 const game=new ArenaGame([...COLLISIONS,hall.door],()=>.5,createTraversal());
 game.state='playing';game.mode='campaign';game.nextWave=game.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(game.player,{x,z,elevation:P.y,grounded:true,hp:100});
 place(288,P.z);
 game.campaignPropTarget=(a,b,t,shot)=>!shot.hostile?network.findHit(a,b,t):null;
 game.onCampaignPropImpact=x=>network.impact(x,game);
 const walk=(x,z)=>{for(let i=0;i<1800;i++){
  const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);if(d<.28)break;
  const yaw=Math.atan2(-dx,-dz);
  game.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
 }};
 return {hall,network,game,walk,place};
}
test('walk from the old relief bridge into the new chamber and stop at the physical exit door',()=>{
 const {game,walk,hall,network}=setup();
 walk(310.8,P.z);assert.ok(game.player.x>310.5);assert.ok(Math.abs(game.player.elevation-P.y)<1e-8);
 assert.equal(hall.unlock(game,network.snapshot()),false);
 walk(342.7,P.z);walk(352,P.z);assert.ok(game.player.x<P.door);
});
test('native hit detection for emplacements and enemy bodies releases the physical door',()=>{
 const {hall,network,game,walk,place}=setup();
 walk(304.5,P.z);
 hall.step(1,game,true);assert.equal(game.enemies.length,0);
 hall.step(2.5,game,true);assert.equal(game.enemies.length,2);
 assert.equal(hall.unlock(game,network.snapshot()),false);
 const fire=(x,y,z,damage=20)=>{
   game.bullets.push({id:game.nextId++,x:x-1.6,y,z,vx:295,vy:0,vz:0,damage,life:1,hostile:false,weapon:'r9'});
   game.step(1/60,{});
 };
 for(const s of HALL_DEFENSES)for(let i=0;i<4;i++){place(s.x-1.6,s.z);fire(s.x,s.y+.95,s.z);}
 assert.equal(network.snapshot().turret.health,0);
 assert.equal(network.snapshot().camera.health,0);
 for(const e of [...game.enemies])for(let i=0;i<11&&e.hp>0;i++){place(e.x-1.6,e.z);fire(e.x,e.elevation+e.aimHeight,e.z,90);}
 assert.equal(hall.snapshot(game).remaining,0);
 assert.equal(hall.unlock(game,network.snapshot()),true);
 for(let i=0;i<120;i++)hall.step(.028,game,true);
 assert.equal(hall.snapshot(game).open,true);place(341,P.z);
 walk(P.landing.x,P.z);assert.ok(sentinelNear(game.player,P.landing));
});
test('restoring the final checkpoint leaves the real door raised and no enemies respawn',()=>{
 const {hall,game}=setup();
 hall.reset(true);hall.step(10,game,true);
 assert.equal(hall.snapshot(game).remaining,0);assert.equal(game.enemies.length,0);assert.ok(hall.door.y>P.y+7);
});
