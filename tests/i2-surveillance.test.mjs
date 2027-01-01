import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {zones} from '../dist/signature-story.js';
import {I2_SURVEILLANCE as cfg,i2SearchRoute,stepI2Surveillance,i2MovementNoise,i2NoiseRadius,i2FootfallMix} from '../dist/i2-surveillance.js';
const grid=['#########','#.......#','#.......#','#.......#','#.......#','#.......#','#########'];
const drone=(x,z,angle=0)=>({x,z,axis:'x',lo:x,hi:x,angle,down:false,lure:0});
const player=(x,z,low=false)=>({x,z,low,elevation:0});
const step=(drones,p,clock,opts={})=>stepI2Surveillance({drones,p,clock,dt:.05,grid,...opts});
function loop(drones,p,from,duration,opts={}){const events=[];for(let t=from;t<from+duration-1e-6;t+=.05)events.push(...step(drones,p,t,opts).events);return events;}
test('Sight confirms before a severe shot, respects cooldown and ceases shooting when cover blocks the view',()=>{
 const d=drone(6,6),p=player(6,10);
 assert.equal(loop([d],p,.05,.2).filter(e=>e.type==='shot').length,0);
 const e=loop([d],p,.25,.5);
 assert.equal(e.filter(e=>e.type==='spotted').length,1);assert.equal(e.filter(e=>e.type==='shot').length,1);
 assert.equal(cfg.hitHP,64);
 assert.equal(loop([d],p,.75,.7).filter(e=>e.type==='shot').length,0);
 assert.equal(loop([d],p,1.45,3,{see:()=>false}).filter(e=>e.type==='shot').length,0);
});
test('Sound causes investigation without injury; standing sprint and landing can be heard; crouched and train-masked movement stay discreet',()=>{
 const p=player(9,9),d=drone(9,6,Math.PI);
 const e=loop([d],p,.05,.3,{speed:5,see:()=>false});
 assert.equal(e.filter(e=>e.type==='shot').length,0);assert.equal(d.searchKind,'sound');assert.equal(d.opticCue,'sound');
 const quiet=drone(9,6,Math.PI);step([quiet],player(9,9,true),.05,{speed:1.2,see:()=>false});assert.equal(quiet.search,undefined);
 const masked=drone(9,6,Math.PI);step([masked],p,.05,{speed:8,trainNoise:true,see:()=>false});assert.equal(masked.search,undefined);
 const landing=drone(9,6,Math.PI);step([landing],p,.05,{landed:true,see:()=>false});assert.equal(landing.searchKind,'sound');
});
test('Only a nearby live reachable second probe is recruited; it physically approaches and cannot shoot through cover',()=>{
 const a=drone(6,6),b=drone(12,6,Math.PI),far=drone(24,15),off=drone(9,6);off.down=true;
 const p=player(6,10),see=d=>d===a;
 const ev=loop([a,b,far,off],p,.05,.8,{see});
 assert.equal(ev.filter(e=>e.type==='reinforcement').length,1);assert.equal(ev.find(e=>e.type==='reinforcement').drone,b);
 assert.equal(b.searchKind,'reinforcement');assert.equal(far.reinforcementUntil,undefined);assert.equal(off.reinforcementUntil,undefined);
 const before=Math.hypot(b.x-p.x,b.z-p.z);
 const later=loop([a,b,far,off],p,.85,1.5,{see});
 assert.ok(Math.hypot(b.x-p.x,b.z-p.z)<before);
 assert.equal(later.filter(e=>e.type==='shot'&&e.drone===b).length,0);
});
test('The search route follows grid cells and cannot cross solid walls or conveyor volumes',()=>{
 const labyrinth=['#######','#..#..#','#..#..#','#..T..#','#.....#','#######'];
 const route=i2SearchRoute(labyrinth,{x:3,z:3},{x:15,z:3});
 assert.ok(route.length>5);
 assert.ok(route.every(p=>!['#','T'].includes(labyrinth[p.z/3][p.x/3])));
 assert.deepEqual(i2SearchRoute(['#####','#.#.#','#####'],{x:3,z:3},{x:9,z:3}),[]);
});
test('Blackout halves visual reach; lure and neutralized probes remain usable without ignoring a real visible contact',()=>{
 const d=drone(6,6),p=player(6,13);
 assert.equal(loop([d],p,.05,1,{off:true}).filter(e=>e.type==='shot').length,0);
 const off=drone(6,6);off.down=true;assert.equal(loop([off],player(6,7),.05,1).length,0);
 const lure=drone(6,6,Math.PI);lure.target={x:6,z:0};lure.lure=7;
 assert.equal(loop([lure],player(6,9),.05,1,{speed:7,see:()=>false}).length,0);assert.equal(lure.search,undefined);
});
test('Production entry applies common ArenaGame damage and updates the HUD, and does not fail merely because suspicion is full',()=>{
 const s=readFileSync(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 assert.match(s,/game.damage\(I2_SURVEILLANCE.hitHP\/resistance,e.drone\)/);
 assert.match(s,/if\(game.player.hp<=0\)\{hud.update/);
 assert.doesNotMatch(s,/if\(alertness>=1\)\{caught/);
 assert.match(s,/if\(game.state==='over'\)\{game.state='playing';pl.hp=100/);
 const w=readFileSync(new URL('../dist/i2-world.js',import.meta.url),'utf8');
 assert.match(w,/dynamicRay.push\(d.cone,d.tracer\)/);
 assert.match(w,/d.tracer.visible=!d.down&&age>=0&&age<.15/);
});
test('The actual centre de tri and register layouts have reachable nearby reinforcements',()=>{
 // The real two probes in each sector are separated by walls and 12–15 m.
 for(const [grid,a,b] of [[zones[1][3],drone(21,9),drone(24,21)],[zones[3][3],drone(21,9),drone(18,24)]]){
  const events=[];for(let t=.05;t<.9;t+=.05)events.push(...stepI2Surveillance({drones:[a,b],p:player(a.home?.x??a.x,(a.home?.z??a.z)+.4),dt:.05,clock:t,grid,see:d=>d===a}).events);
  assert.ok(events.some(e=>e.type==='reinforcement'&&e.drone===b));
  assert.ok(b.reinforcementUntil>cfg.reinforceMemory);
 }
});

test('Normal walking including full touch walk speed causes no search even close by, and fast movement increases hearing range smoothly',()=>{
 const p=player(9,9),d=drone(9,6,Math.PI);
 for(const speed of [0,.5,1.1,2.2,2.75,3.1]){
  const fresh=drone(d.x,d.z,d.angle);
  loop([fresh],p,.05,.4,{speed,see:()=>false});
  assert.equal(fresh.search,undefined,'quiet speed '+speed);
  assert.equal(i2NoiseRadius({speed}),0);
 }
 assert.ok(i2NoiseRadius({speed:3.5})>0);
 assert.ok(i2NoiseRadius({speed:4.5})>i2NoiseRadius({speed:3.5}));
 assert.ok(i2NoiseRadius({speed:6})>i2NoiseRadius({speed:4.5}));
 assert.equal(i2NoiseRadius({speed:1.6,low:true}),0);
 assert.equal(i2NoiseRadius({speed:0,jerk:100}),0);
 assert.equal(i2NoiseRadius({landingImpact:2}),0);
 assert.ok(i2NoiseRadius({landingImpact:8})>5);
});
test('Noise samples only actual post-collision travel, not the command, and distinguishes abrupt changes from steady travel',()=>{
 const before={x:0,z:0,grounded:true,verticalSpeed:0};
 const blocked=i2MovementNoise(before,before,.05,{x:5,z:0});
 assert.equal(i2NoiseRadius(blocked),0);
 const slow=i2MovementNoise(before,{...before,x:.1375},.05,{x:2.75,z:0});
 assert.equal(i2NoiseRadius(slow),0);
 const fast=i2MovementNoise(before,{...before,x:.25},.05,{x:5,z:0});
 const slowFrame=i2MovementNoise(before,{...before,x:.625},.125,{x:5,z:0});assert.ok(i2NoiseRadius(slowFrame)>4);
 assert.ok(i2NoiseRadius(fast)>4);
 const abrupt=i2MovementNoise(before,{...before,z:.1375},.05,{x:2.75,z:0});
 assert.ok(i2NoiseRadius(abrupt)>0);
 const reset=i2MovementNoise(before,{...before,x:20},.05,{x:5,z:0});
 assert.equal(i2NoiseRadius(reset),0);
 const airborne=i2MovementNoise(before,{...before,x:.25,grounded:false},.05,{x:5,z:0});
 assert.equal(i2NoiseRadius(airborne),0);
 const landing=i2MovementNoise({...before,grounded:false,verticalSpeed:-8},before,.05);
 assert.ok(i2NoiseRadius(landing)>5);
});
test('Recorded footsteps are progressively quieter and softer at lower real speed and crouched posture',()=>{
 const walk=i2FootfallMix({speed:2.2}),run=i2FootfallMix({speed:5});
 assert.ok(walk.volume<run.volume&&walk.cutoff<run.cutoff);
 assert.ok(i2FootfallMix({speed:1.1,crouched:true}).volume<walk.volume);
 assert.ok(i2FootfallMix({speed:6,landing:true}).volume>run.volume);
 const s=readFileSync(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 assert.match(s,/i2MovementNoise\(before,player,dt,movementNoise\)/);
 assert.match(s,/moving:movementNoise.speed>.10/);
 assert.match(s,/bank.play\(surface,\{\.\.\.event,\.\.\.i2FootfallMix\(event\)\}\)/);
});
