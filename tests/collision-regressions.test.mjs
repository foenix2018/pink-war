import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,moveInArena,segmentBox} from '../dist/game-logic.js';
import {RoomGame} from '../dist/room-game.js';
import {moveProbe} from '../dist/aerial-probes.js';
import {traceGrapple} from '../dist/grapple-logic.js';
import {createCheckpointBeacon} from '../dist/checkpoint-beacon.js';
import {collisionNormal,footprintContains,rampCollision} from '../dist/world-collision.js';
import {isRoomBarrier} from '../dist/room-layout.js';

const noTerrain={routes:[],lifts:[],height:()=>0,surfaces:()=>[]};
const wall={x:0,z:0,hx:.016,hz:6,y:0,height:3};
const makeGame=obstacles=>{
 const game=new ArenaGame(obstacles,()=>.5,noTerrain);
 game.nextWave=-1;game.toSpawn=0;return game;
};

test('a rotated solid stops footsteps, drones, grapples and a shot at the visible face',()=>{
 const rotated={...wall,hx:4,hz:.06,collisionYaw:Math.PI/2};
 const a={x:-2,y:1.4,z:3},b={...a,x:2};
 const t=segmentBox(a,b,rotated);
 assert.ok(t>.48&&t<.50);
 assert.ok(collisionNormal({x:a.x+4*t,y:a.y,z:a.z},rotated).x<-.99);
 assert.ok(traceGrapple(a,{x:1,y:0,z:0},[rotated])?.attachable);
 const player={x:a.x,z:a.z,elevation:0};
 moveInArena(player,4,0,.55,[rotated]);
 assert.ok(player.x<-.60);
 const drone={x:a.x,z:a.z,elevation:1,worldBounds:{min:-162,max:162}};
 moveProbe({obstacles:[rotated]},drone,4,0,0,segmentBox);
 assert.ok(drone.x<-.9);
 const far={x:121,z:120,elevation:1,worldBounds:drone.worldBounds};
 moveProbe({obstacles:[]},far,1,0,1,segmentBox);
 assert.deepEqual([far.x,far.z],[122,121]);
});

test('an oversize step stops at the first wall and an overlapping capsule can retreat to its own side',()=>{
 const near={...wall,x:0,hx:.18},far={...wall,x:2,hx:.18};
 for(const obstacles of [[near,far],[far,near]]){
  const player={x:-4,z:0,elevation:0};
  moveInArena(player,12,0,.55,obstacles);
  assert.ok(Math.abs(player.x+.73)<1e-7);
  player.x=-.4;
  moveInArena(player,2,0,.55,obstacles);assert.equal(player.x,-.4);
  moveInArena(player,-.6,0,.55,obstacles);assert.equal(player.x,-1);
 }
 const asymmetric={x:0,z:0,elevation:0,worldBounds:{min:-10,max:20}};
 moveInArena(asymmetric,-100,100,.55,[]);
 assert.deepEqual([asymmetric.x,asymmetric.z],[-9.45,19.45]);
});

test('jumping under a solid lintel hits its underside and falling onto a tall prop lands on top',()=>{
 const roof={x:0,z:0,y:2.4,hx:2,hz:2,height:.7};
 const game=makeGame([roof]);
 Object.assign(game.player,{x:0,z:0,elevation:.55,grounded:false,verticalSpeed:7});
 game.settle(game.player,.05,true);assert.ok(Math.abs(game.player.elevation-.60)<1e-8);
 Object.assign(game.player,{elevation:3.15,grounded:false,verticalSpeed:-12});
 game.settle(game.player,.05,true);assert.ok(Math.abs(game.player.elevation-3.1)<1e-8);assert.equal(game.player.grounded,true);
 game.settle(game.player,.05,true);assert.ok(Math.abs(game.player.elevation-3.1)<1e-8);
 Object.assign(game.player,{elevation:0,crouched:true,grounded:true});
 game.obstacles=[{...roof,y:1.35}];game.step(.025,{crouchToggle:true});
 assert.equal(game.player.crouched,true);
});

test('a bullet grazing a hitbox through the side of a thin wall deals no damage',()=>{
 const game=makeGame([wall]);
 Object.assign(game.player,{x:-.568,z:0,elevation:0});
 const shot={id:901,x:.03,y:1.25,z:1,vx:0,vy:0,vz:-50,life:2,hostile:true,damage:30,splash:0};
 game.bullets.push({...shot});game.step(.05,{});
 assert.equal(game.player.hp,100);
 assert.equal(game.bullets.length,1,'the unobstructed near-side trajectory continues');
 game.bullets=[{...shot,x:-.568}];game.step(.05,{});
 assert.ok(game.player.hp<100,'the same shot on the exposed side still hits');
});

test('scanned walls block room movement and knockback even when both endpoints are playable',()=>{
 assert.ok(isRoomBarrier({isFloor:false,kind:'wall',isCover:false}));
 assert.ok(isRoomBarrier({isFloor:false,kind:'mesh',isCover:false}));
 assert.equal(isRoomBarrier({isFloor:true,kind:'floor'}),false);
 const room=new RoomGame({canStand:()=>true,trace:(a,b)=>{
  const t=segmentBox(a,b,wall);return t===null?null:{t};
 }},()=>.5);
 const enemy={x:-1,z:0,elevation:0,groundY:0,aimHeight:1.2,radius:.35};
 room.knockback(enemy,3,0);assert.equal(enemy.x,-1);
 room.knockback(enemy,-.4,0);assert.equal(enemy.x,-1.4);
});

test('a ramp uses its sloped thickness for rays and leaves the path above it free',()=>{
 const ramp=rampCollision([0,2,-4],[0,6,4],2,.25);
 assert.ok(footprintContains(ramp,0,-3));
 const hit=segmentBox({x:0,y:5,z:-3},{x:0,y:1,z:-3},ramp);
 assert.equal(hit,.625);
 assert.equal(segmentBox({x:0,y:3.4,z:-3},{x:0,y:6.4,z:3},ramp),null);
});

for(const webgpu of [false,true])test('the checkpoint has fixed scale on repeated death and clock reset / '+(webgpu?'WebGPU':'WebGL'),()=>{
 const scene=new T.Scene(),beacon=createCheckpointBeacon(T,{scene,renderer:{backend:{isWebGPUBackend:webgpu}}});
 const game=makeGame([]),cp={id:'ramp',x:4,y:0,z:4};
 game.checkpointPosition=cp;game.time=216.4;beacon.update(game,0);
 assert.equal(beacon.root.position.x,5.6);
 for(const time of [0,.1,.28,3,125,0,.09,2]){
  game.state='lost';beacon.update(game,0);assert.equal(beacon.root.visible,false);
  game.state='playing';game.time=time;beacon.update(game,0);
  assert.equal(beacon.root.visible,true);
  assert.deepEqual(beacon.root.scale.toArray(),[1,1,1]);
  assert.equal(scene.children.length,1);
 }
 game.obstacles=[{...wall,x:5.6,z:4,hz:.24,hx:.24}];beacon.update(game,0);
 assert.equal(beacon.root.position.x,2.4);
 beacon.dispose();assert.equal(scene.children.length,0);
});

test('a terrain ridge stops bullets between two clear endpoints on the final chapters',async()=>{
 const {heightfieldHit}=await import('../dist/world-collision.js');
 const grid={min:0,step:2},height=x=>Math.max(0,3-1.5*Math.abs(x-2));
 const traceGround=(a,b)=>heightfieldHit(a,b,height,grid);
 const a={x:0,y:1.25,z:0},b={x:4,y:1.25,z:0};
 assert.ok(Math.abs(traceGround(a,b)-1.25/6)<.001);
 assert.equal(traceGround({...a,y:3.05},{...b,y:3.05}),null);
 const game=new ArenaGame([],()=>.5,{...noTerrain,height,traceGround});
 game.nextWave=-1;game.toSpawn=0;
 Object.assign(game.player,{x:a.x,z:a.z,elevation:0});
 game.bullets.push({id:902,...b,vx:-100,vy:0,vz:0,life:2,hostile:true,damage:45,splash:0});
 game.step(.05,{});
 assert.equal(game.player.hp,100);
 assert.equal(game.bullets.length,0);
 assert.ok(game.drainEvents().some(e=>e.type==='impact'&&e.surface==='rock'));
});

for(const chapter of [9,10,11,12])test('falling out of M'+chapter+' returns to the real checkpoint',async()=>{
 const name='m'+String(chapter).padStart(2,'0');
 const L=await import('../dist/'+name+'-layout.js'),{['createM'+String(chapter).padStart(2,'0')+'Mission']:createMission}=await import('../dist/'+name+'-mission.js');
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal()),mission=createMission({game});
 mission.start();game.invulnerable=0;game.player.elevation=-50;
 mission.update();
 assert.ok(game.player.hp<100);
 assert.ok(Math.abs(game.player.elevation-L.START.y)<.04);
 assert.ok(game.player.grounded);
});
