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
 // La garnison est en faction dès l'ouverture de la herse : loin du joueur, en patrouille, sans l'avoir repéré.
 hall.garnison(game);assert.equal(game.enemies.length,3);
 assert.ok(game.enemies.every(e=>e.awareness==='patrol'&&Math.hypot(e.x-game.player.x,e.z-game.player.z)>40));
 walk(304.5,P.z);
 hall.step(1,game,true);assert.equal(game.enemies.length,3,'aucune apparition à l’entrée');
 assert.ok(game.enemies.every(e=>e.awareness==='engaged'));
 hall.step(2.5,game,true);assert.equal(game.enemies.length,3);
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
test('the lined vestibule preserves the level route and both walking lanes',async()=>{
 const {VESTIBULE_FRAMES,VESTIBULE_SERVICE_LIMIT}=await import('../dist/m19bis-sentinel-vestibule.js');
 const {sentinelWalk}=await import('../dist/m19bis-sentinel-plan.js');
 const {game,walk}=setup();assert.equal(VESTIBULE_FRAMES.length,4);
 assert.ok(VESTIBULE_FRAMES.every(x=>x>P.start&&x<304));
 assert.ok(VESTIBULE_SERVICE_LIMIT>4.0);
 for(const [x,z] of [[295.0,P.z-2.95],[301.1,P.z-2.95],[303.4,P.z],[300.2,P.z+2.95],[295.10,P.z+2.95]]){
  walk(x,z);assert.ok(Math.hypot(game.player.x-x,game.player.z-z)<.31);
  assert.ok(Math.abs(game.player.elevation-sentinelWalk(x,z).height)<1e-8);
 }
});
test('the nave service bays and ties are inside the existing slab extents',async()=>{
 const {HALL_RIBS,HALL_SERVICE_BAYS}=await import('../dist/m19bis-sentinel-nave.js');
 const {HALL_FLOORS,sentinelWalk}=await import('../dist/m19bis-sentinel-plan.js');
 const main=HALL_FLOORS[1];
 assert.equal(HALL_RIBS.length,6);assert.equal(HALL_SERVICE_BAYS.length,4);
 for(const x of [...HALL_RIBS,...HALL_SERVICE_BAYS]){
  assert.ok(Math.abs(x-main.x)<main.hx);
  assert.equal(sentinelWalk(x,P.z).height,P.y);
 }
});
test('the exit keeps its real guided motion and permits a level return from ORDRE',async()=>{
 const {HALL_DOOR_MOTION}=await import('../dist/m19bis-sentinel-plan.js');
 const {hallExitSignal}=await import('../dist/m19bis-hall-exit.js');
 const {ordreWalk}=await import('../dist/m19bis-ordre-plan.js');
 const {hall,game,place,walk}=setup();
 assert.equal(hallExitSignal(hall.snapshot(game)).key,'locked');
 hall.reset(true);
 assert.equal(hallExitSignal(hall.snapshot(game)).key,'open');
 assert.equal(hall.door.y,P.y+HALL_DOOR_MOTION.travel);
 place(349,P.z);walk(356.1,P.z);
 assert.ok(game.player.x>355.8);
 assert.ok(Math.abs(game.player.elevation-ordreWalk(game.player.x,P.z).height)<1e-8);
 walk(347,P.z);assert.ok(game.player.x<347.3);assert.ok(Math.abs(game.player.elevation-P.y)<1e-8);
});
test('the three practicals attach above the playable volume, with no extra real light sources',async()=>{
 const {HALL_PRACTICALS,installHallPracticals}=await import('../dist/m19bis-hall-modern.js');
 const {HALL_RIBS}=await import('../dist/m19bis-sentinel-nave.js');
 assert.equal(HALL_PRACTICALS.length,3);
 assert.equal(new Set(HALL_PRACTICALS.map(p=>p.color)).size,3);
 assert.ok(HALL_PRACTICALS.slice(1).every(p=>HALL_RIBS.includes(p.x)&&p.anchor===18.47));
 const samples=[];
 installHallPracticals(T,{add:g=>{assert.ok(g.index.count>50);g.dispose();},box:(k,x,y)=>samples.push(y),bar:(k,a,b)=>samples.push(a[1],b[1]),low:true});
 assert.ok(samples.every(y=>y>P.y+5.9));
});
test('new ruby jamb markers stay outside the opening and cover plates do not widen the floor footprint',async()=>{
 const {detailHallFootlights,hallCoverFace}=await import('../dist/m19bis-hall-modern.js');
 const {HALL_COVERS,HALL_DOOR_MOTION}=await import('../dist/m19bis-sentinel-plan.js');
 let count=0;
 detailHallFootlights({box:(key,x,y,z,w,h,d)=>{assert.ok(Math.abs(z-P.z)-d/2>HALL_DOOR_MOTION.halfZ);if(key==='red')count++;},bar:(key,a,b,r)=>{assert.ok(Math.abs(a[2]-P.z)-r>HALL_DOOR_MOTION.halfZ);}});
 assert.equal(count,2);
 for(const [i,p] of HALL_COVERS.entries())hallCoverFace({box:(k,x,y,z,w,h,d)=>{
  assert.ok(Math.abs(z-P.z-p.dz)+d/2<p.hz&&y-h/2>P.y+.18);
 }},p,i);
});
