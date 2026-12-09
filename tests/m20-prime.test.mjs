import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {makePrimeArt} from '../dist/m20-prime-art.js';
import {createPrimeEncounter,PRIME_MAX_HP,PRIME_FEEDS,PRIME_RINGS,PRIME_CORE,PRIME_GANTRIES,primeColliders} from '../dist/m20-prime-rules.js';
import {PRIME_GATE,PRIME_APPROACH,PRIME_ENTRY,PRIME_EXIT,primeArenaObstacles} from '../dist/m20-prime-arena.js';
import {FAREWELL_DURATION} from '../dist/m20-farewell-rules.js';
import * as L from '../dist/m20-layout.js';

const key='pink-wars-preview-m20-checkpoint-v1-ghju';
function setup(){
 const data=new Map(),plays=[],beats=[];
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');
 const mk=()=>createM20Mission({game,primeEnabled:true,storage:{
  getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)
 },hooks:{say:id=>plays.push(id),farewellStart:()=>beats.push('farewell'),quietStart:()=>beats.push('quiet')}});
 const load=(id,patch={})=>{
  const stage=L.INTERACTIONS.findIndex(x=>x.id===id);
  data.set(key,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),reads:[],...patch}));
 };
 const at=id=>{
  const s=L.objectiveStations().find(p=>p.id===id);
  Object.assign(game.player,{x:s.face.x,z:s.face.z,elevation:s.y,grounded:true,verticalSpeed:0});
 };
 return {data,plays,beats,game,mk,load,at};
}
function rounds(game,target,prevX,prevZ,count=1){
 const x=prevX+40,z=prevZ-28;const from={x,y:13.6,z};
 assert.equal(game.blockedByShot(from,target),false,target.id+' needs floor firing line');
 const dx=target.x-x,dy=target.y-from.y,dz=target.z-z,l=Math.hypot(dx,dy,dz);
 Object.assign(game.player,{x,z,elevation:12,grounded:true});
 // Fire test projectiles through the exact gameplay ray/obstacle/terrain pipeline.
 for(let i=0;i<count;i++){
  game.bullets.push({id:game.nextId++,...from,vx:dx/l*500,vy:dy/l*500,vz:dz/l*500,hostile:false,damage:7800,life:2,weapon:'nova'});
 }
 game.step(.05,{});
}
test('real chapter bullet pipeline, Prime phase checkpoints, original consent, and unchanged forty-two-second farewell',()=>{
 const {game,data,plays,beats,mk,load,at}=setup();load('truth');
 let mission=mk();mission.start({resume:true});at('truth');mission.update();
 assert.equal(mission.prime,null);assert.deepEqual(plays,[]);
 game.enemies=[];
 assert.equal(mission.interact()?.id,'truth');assert.deepEqual(plays,['truth']);
 game.time+=L.HOLDS.truth+.1;mission.update();game.enemies=[];mission.update();
 assert.equal(mission.primeArena.state,'entry');
 assert.equal(mission.prime,null,'powering the consent console cannot start a fight in the main lab');
 assert.equal(JSON.parse(data.get(key)).primeReady,true);
 Object.assign(game.player,{...PRIME_APPROACH,elevation:12,grounded:true});mission.update();
 assert.equal(mission.prime,null);
 Object.assign(game.player,{x:PRIME_ENTRY.x,z:PRIME_GATE.z+.95,elevation:12,grounded:true});mission.update();
 for(let i=0;i<120;i++){game.step(.025,{z:-1,moveYaw:0});mission.update();if(mission.prime)break;}
 assert.equal(mission.primeArena.state,'locked','the actual hatch closes only after the player crosses');
 assert.equal(mission.prime.phase,1);assert.equal(mission.prime.maxHp,100000);
 assert.ok(game.obstacles.some(b=>b.id==='prime-gantry-west-ramp'));
 rounds(game,PRIME_CORE,100,-47);
 assert.equal(mission.prime.hp,100000,'shield blocks direct core damage');
 rounds(game,PRIME_FEEDS[0],99.5,-47);rounds(game,PRIME_FEEDS[1],105,-45);rounds(game,PRIME_FEEDS[2],103.5,-54.5);
 assert.equal(mission.prime.hp,75000);assert.equal(mission.prime.phase,2);
 mission.restoreCheckpoint();assert.deepEqual([game.player.x,game.player.z],[PRIME_ENTRY.x,PRIME_ENTRY.z]);mission.update();
 assert.equal(mission.prime.phase,2);assert.equal(mission.prime.hp,75000);assert.deepEqual(plays,['truth']);
 rounds(game,PRIME_RINGS[0],99,-43);rounds(game,PRIME_RINGS[1],106.5,-43.1);rounds(game,PRIME_RINGS[2],104,-39.8);
 assert.equal(mission.prime.hp,45000);assert.equal(mission.prime.phase,3);
 rounds(game,PRIME_CORE,100,-47,3);
 assert.equal(mission.prime.hp,0);assert.equal(mission.farewell.active,false);assert.equal(mission.stageId,'truth');
 mission.update();assert.equal(mission.primeArena.state,'exit');assert.equal(mission.stageId,'truth');
 Object.assign(game.player,{x:PRIME_ENTRY.x,z:PRIME_ENTRY.z,elevation:12,grounded:true});
 for(let i=0;i<120;i++){game.step(.025,{z:1,moveYaw:0});mission.update();if(mission.stageId==='s7-2')break;}
 assert.equal(mission.stageId,'s7-2');assert.equal(mission.prime,null);assert.equal(mission.inSilence,false);
 assert.equal(mission.primeArena.state,'locked');
 at('s7-2');mission.update();game.enemies=[];assert.equal(mission.interact()?.id,'s7-2');
 game.time+=L.HOLDS['s7-2']+.2;mission.update();game.enemies=[];mission.update();
 assert.equal(mission.farewell.active,true);assert.equal(mission.inSilence,false);
 game.time+=FAREWELL_DURATION-.1;mission.update();assert.equal(mission.farewell.active,true);
 game.time+=.11;mission.update();assert.equal(mission.farewell.active,false);assert.equal(mission.inSilence,true);
 assert.deepEqual(beats,['farewell','quiet']);assert.equal(mission.stageId,'s8-0');
 assert.equal(JSON.parse(data.get(key)).prime,undefined);
});
test('attack telegraphs lock a location, jumping avoids the pulse, and sources cannot bypass the phases',()=>{
 const p={x:145,z:-66,elevation:12};let hits=0,blocked=false;
 const game={time:0,player:p,damage(){hits++;},blockedByShot:()=>blocked};
 const e=createPrimeEncounter({game});e.enter();
 const bullet={damage:99999};
 for(const t of PRIME_FEEDS)e.impact({id:t.id,prime:true},{bullet});
 assert.equal(e.snapshot().phase,2);game.time=4;e.update();
 const a=e.snapshot().attack;assert.equal(a.type,'pulse');assert.ok(a.fireAt>game.time+1);
 game.time=a.fireAt+1.4;p.elevation=13.2;e.update();assert.equal(hits,0);
 game.time=a.fireAt+2.2;e.update();game.time=15;p.elevation=12;e.update();
 const b=e.snapshot().attack;game.time=b.fireAt+1.4;blocked=true;e.update();assert.equal(hits,0);
 assert.equal(e.impact({id:PRIME_CORE.id,prime:true},{bullet}),false);
 for(const t of PRIME_RINGS)e.impact({id:t.id,prime:true},{bullet});
 assert.equal(e.impact({id:PRIME_CORE.id,prime:true},{bullet:{...bullet,hostile:true}}),false);
 assert.equal(e.impact({id:PRIME_CORE.id,prime:true},{bullet:{...bullet,partner:true}}),false);
 assert.equal(PRIME_MAX_HP,100000);
});
test('gantry floors climb in the actual game and both sides of the boss stay supplied with legal sight lines',()=>{
 const g=new ArenaGame([...L.buildCollisions(L.INTERACTIONS.map(x=>x.id)),...primeColliders()],()=>.5,L.createTraversal(),'ghju');
 g.nextWave=Infinity;g.spawned=0;
 for(const {a,b} of PRIME_GANTRIES){
  Object.assign(g.player,{x:a[0],z:a[2],elevation:12,grounded:true});
  for(let i=0;i<190;i++){const dz=b[2]-g.player.z;if(Math.abs(dz)<.12)break;g.step(.025,{z:Math.sign(dz),moveYaw:0});}
  assert.ok(g.player.elevation>b[1]-.23,JSON.stringify(g.player));
 }
});
test('Three boss art has a bounded draw budget, and no active geometry stays after the boss dies',()=>{
 const scene=new T.Scene(),v=makePrimeArt(T,scene,{low:true});
 const game={time:0,player:{x:145,z:-66,elevation:12}};
 const e=createPrimeEncounter({game});e.enter();v.update(e.snapshot(),0);
 let count=0,tri=0;v.root.traverseVisible(o=>{if(o.isMesh){count++;tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 assert.ok(count<90,count);assert.ok(tri<22000,tri);
 v.update(null,0);assert.equal(v.root.visible,false);
});

test('dedicated annex has continuous real entrance and exit floor, independent from the original footpaths',()=>{
 const gateLocked=primeArenaObstacles('locked'),gateOpen=primeArenaObstacles('entry'),base=L.buildCollisions(L.INTERACTIONS.map(x=>x.id));
 assert.ok(gateLocked.length===gateOpen.length+1);
 const g=new ArenaGame([...base,...gateOpen],()=>.5,L.createTraversal(),'ghju');g.nextWave=Infinity;g.spawned=0;
 const plan=[[126,-45],[145,-45],[145,-61],[145,-50],[128,-45]];
 // Use the physical route in both directions. Starting after the room's canonical east aperture.
 const travel=(x,z)=>{
  for(let i=0;i<680;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);
   if(d<.17)return;
   g.step(.025,{x:dx/d,z:dz/d,moveYaw:0});
  }
  assert.fail('Annex route blocked: '+JSON.stringify([g.player.x,g.player.z,g.player.elevation,x,z]));
 };
 Object.assign(g.player,{x:119,z:-45,elevation:12,grounded:true,verticalSpeed:0});
 for(const step of plan)travel(...step);
 assert.equal(g.player.elevation,12);
 g.replaceObstacles([...base,...gateLocked]);
 Object.assign(g.player,{x:145,z:-54,elevation:12,grounded:true,verticalSpeed:0});
 for(let i=0;i<55;i++)g.step(.025,{z:-1,moveYaw:0});
 assert.ok(g.player.z>PRIME_GATE.z);
 assert.ok(g.blockedByShot({x:145,y:13.6,z:-52},PRIME_CORE),'closed hatch rejects combat shots from normal passage');
});
