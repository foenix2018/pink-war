import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createFootfallCadence,footfallLength} from '../dist/player-footfall-cadence.js';
import {createAmbience} from '../dist/ambience.js';
import {createSurfaceSteps,walkingSurface,SURFACE_CLIPS} from '../dist/surface-steps.js';
import {acousticRoomAt,ROOM_ACOUSTICS} from '../dist/room-acoustics.js';
import {footfallReflection,disposeLaserAudio} from '../dist/laser-sound.js';
import {n19ReflectionRoom} from '../dist/m19bis-acoustics.js';
import {createTraversal,COLLISIONS} from '../dist/m19bis-layout.js';
import {zoneMix} from '../dist/recorded-zone-audio.js';
import {audioMock} from './audio-mock.mjs';
function walk(hz,speed,crouched=false){
 const stepper=createFootfallCadence(),p={x:0,z:0,grounded:true,crouched},events=[];
 const dt=1/hz;stepper.step(dt,p);
 for(let i=1;i<=hz*4;i++){p.z=-speed*i*dt;const cue=stepper.step(dt,p);if(cue)events.push(cue);}
 return events;
}
test('distance-derived alternating foot contacts keep walk/run/crouch cadence across 10–120 fps',()=>{
 for(const [speed,crouched] of [[2.2,false],[4.8,false],[6.0,false],[1.1,true]]){
  const n=Math.floor(speed*4/footfallLength(speed,crouched)+1e-7);
  for(const hz of [10,30,60,120]){
   const events=walk(hz,speed,crouched);assert.equal(events.length,n,[hz,speed,crouched]);
   assert.ok(events.every((e,i)=>e.kind==='step'&&e.foot===i%2&&e.crouched===crouched));
  }
 }
 // Allonger le pas avant d'accélérer : 130 pas/min en marche vive, 181 en pleine course (voir 542-allure-et-sols).
 assert.ok(Math.abs(footfallLength(2.2)-1.015)<.01);assert.ok(Math.abs(footfallLength(6)-1.99)<.01);
 assert.ok(Math.abs(footfallLength(1.1,true)-.754)<.01);
});
test('wall, slide, lift, teleport or pause cannot accumulate an audible backlog',()=>{
 const s=createFootfallCadence(),p={x:0,z:0,grounded:true};
 const frame=(patch={},opts={})=>{Object.assign(p,patch);return s.step(.05,p,opts);};
 frame();for(let i=0;i<30;i++)assert.equal(frame(),null);
 for(const state of ['sliding','onLift','jetpackActive','mantle']){
  for(let i=0;i<20;i++)assert.equal(frame({[state]:true,x:p.x+.3}),null,state);
  assert.equal(frame({[state]:false}),null);
  assert.equal(frame({x:p.x+.15}),null);
 }
 assert.equal(frame({x:p.x+80}),null);
 assert.equal(frame({x:p.x+.15}),null);
 frame({}, {active:false});assert.equal(frame({x:p.x+1}),null);
 assert.equal(s.step(1,p),null);
});
test('one harder recorded landing only after a real fall; no ground steps in the air',()=>{
 const s=createFootfallCadence(),p={x:0,z:0,grounded:true,verticalSpeed:0};s.step(.05,p);
 for(let i=0;i<8;i++){p.grounded=false;p.verticalSpeed=-i;p.x+=.12;assert.equal(s.step(.05,p),null);}
 p.grounded=true;p.verticalSpeed=0;const contact=s.step(.05,p);
 assert.equal(contact.kind,'landing');assert.ok(contact.speed>=4);
 assert.equal(s.step(.05,p),null);
 p.grounded=false;p.verticalSpeed=-1;s.step(.05,p);p.grounded=true;assert.equal(s.step(.05,p),null);
});
test('real N19 materials: exterior gravel, metal forge/basin and concrete/metal room finish',()=>{
 const t=createTraversal(),g={obstacles:COLLISIONS,surfacesAt:t.surfaces,time:0},at=(x,z)=>{g.player={x,z,elevation:t.surfaces(x,z)[0].height};return walkingSurface(g);};
 assert.equal(at(-20,25),'gravel');assert.equal(at(12.5,-220),'metal');
 assert.equal(at(15,-214),'metal');assert.equal(at(27.5,-320),'metal');
 const room=(x,z)=>n19ReflectionRoom({x,z});
 assert.equal(room(-2,24),null);assert.equal(room(12.5,-220),'hall');assert.equal(room(27.5,-320),'corridor');assert.equal(room(356,-344),'corridor');assert.equal(room(375,-344),'hall');
});
test('surface query uses actual rotated/slope support, ignores disabled objects and asks traversal once',()=>{
 const b={x:0,z:0,y:0,hx:.5,hz:3,height:.2,collisionYaw:Math.PI/2,slope:.2,surface:'metal'};
 const p={x:2,z:0,elevation:.6};assert.equal(walkingSurface({player:p,obstacles:[b]}),'metal');
 let calls=0;assert.equal(walkingSurface({player:p,obstacles:[{...b,noCollision:true}],surfacesAt:()=>{calls++;return [{height:.6,surface:'wood'}];}}),'wood');assert.equal(calls,1);
});
test('recorded footfalls reuse selective banks and the same two acoustic taps; landing is louder and lower',async()=>{
 const {ctx,nodes}=audioMock();const urls=[];
 ctx.decodeAudioData=async()=>({duration:.2});
 const bank=createSurfaceSteps(ctx,{surfaces:['metal'],fetchFile:async url=>{urls.push(url.href);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}}});
 await bank.load();assert.equal(urls.length,SURFACE_CLIPS.metal.length);
 const g={player:{x:12.5,z:-220,elevation:-3.03},acousticRoomAt:n19ReflectionRoom};
 const reflection=footfallReflection(ctx,g);assert.ok(reflection);
 assert.equal(nodes.filter(n=>n.kind==='delay').length,2);
 assert.equal(bank.play('metal',{destination:ctx.destination,speed:5,foot:0,reflection}),true);
 let gain=nodes.filter(n=>n.kind==='gain'&&n.connections.includes(reflection)).at(-1);const normal=gain.gain.value;
 let source=nodes.filter(n=>n.kind==='buffer').at(-1);const ordinaryRate=source.playbackRate.value;
 ctx.tick(.3);g.player.z=-320;g.player.x=27.5;ctx.tick(.12);assert.equal(footfallReflection(ctx,g),reflection);
 assert.deepEqual(nodes.filter(n=>n.kind==='delay').map(n=>n.delayTime.value),ROOM_ACOUSTICS.corridor.delay);
 assert.equal(bank.play('metal',{destination:ctx.destination,speed:5,reflection,landing:true}),true);
 gain=nodes.filter(n=>n.kind==='gain'&&n.connections.includes(reflection)).at(-1);source=nodes.filter(n=>n.kind==='buffer').at(-1);
 assert.ok(gain.gain.value>normal);assert.ok(source.playbackRate.value<ordinaryRate);
 bank.pause();assert.equal(bank.stats().voices,0);bank.dispose();disposeLaserAudio(ctx);assert.ok(nodes.every(n=>n.disconnected));
});
test('ambience reads crouch and surface lazily, speech-only passage keeps existing dry footfalls',()=>{
 const {ctx,nodes}=audioMock(),events=[];let surfaceQueries=0;
 const a=createAmbience(ctx,{footstepFetch:async()=>({ok:false}),footsteps:{load(){},play(s,o){events.push({s,...o});return true;},pause(){},dispose(){}}});
 const p={x:0,z:0,grounded:true,crouched:true},g={player:p,obstacles:[]};
 const update=(silence=false)=>{ctx.tick(.05);a.update(.05,{active:true,moving:true,position:p,acousticGame:g,footstepsOnly:silence,surface:()=>{surfaceQueries++;return 'wood';}});};
 update();for(let i=0;i<80;i++){p.x+=.055;update();}
 assert.ok(events.length>=5);assert.equal(surfaceQueries,events.length);assert.ok(events.every(e=>e.crouched&&e.s==='wood'&&e.reflection));assert.equal(nodes.filter(n=>n.kind==='delay').length,2);
 const before=events.length;for(let i=0;i<30;i++){p.x+=.055;update(true);}
 assert.ok(events.length>before);assert.ok(events.slice(before).every(e=>!e.reflection));
 a.dispose();disposeLaserAudio(ctx);
});
test('rotated solid acoustic roofs and seated/crouched listening positions match the world',()=>{
 const b={x:0,z:0,y:3,hx:2,hz:7,height:.3,collisionYaw:Math.PI/2,kind:'roof'};
 assert.equal(acousticRoomAt({obstacles:[b]},{x:5,z:0,y:1.55}),'corridor');
 assert.equal(acousticRoomAt({obstacles:[{...b,noCollision:true}]},{x:5,z:0,y:1.55}),'outdoor');
 const source=[{id:'room',x:0,z:0,y:2,r:6,gain:1,room:'hall'}],locate=()=> 'hall';
 const standing=zoneMix({x:1,z:0,elevation:0},0,{},source,locate,()=>true).sources[0];
 const crouch=zoneMix({x:1,z:0,elevation:0,crouched:true},0,{},source,locate,()=>true).sources[0];
 assert.ok(crouch.level<standing.level);
});
test('the actual N19 and campaign adapters use the shared cadence and continuously refresh room',()=>{
 const read=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
 for(const n of ['ile-play.js','i3-play.js','vallee-play.js','niveau19.js'])assert.match(read(n),/createFootfallCadence\(\)/);
 for(const n of ['game.js','niveau3.js','niveau4.js','ligne9.js',...Array.from({length:13},(_,i)=>'niveau'+(i+6)+'.js'),'niveau20.js','couronne-helix.js'])assert.match(read(n),/ambience\?\.update\(dt,\{acousticGame:game/);
 assert.match(read('niveau19.js'),/playerSteps\?\.play\(walkingSurface\(game\)/);
 assert.match(read('niveau19.js'),/if\(ready&&!finished\)sound\(\)/);
});
test('surface bank prepares first takes across materials with at most four concurrent requests',async()=>{
 const {ctx}=audioMock();let inFlight=0,peak=0;const sequence=[];
 ctx.decodeAudioData=async()=>({duration:.2});
 const bank=createSurfaceSteps(ctx,{surfaces:['metal','concrete','tarmac','gravel','stone'],fetchFile:async u=>{
  inFlight++;peak=Math.max(peak,inFlight);sequence.push(u.pathname);
  await new Promise(resolve=>setTimeout(resolve,1));inFlight--;
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};
 }});
 await bank.load();assert.equal(peak,4);assert.equal(bank.stats().loaded,17);
 assert.equal(new Set(sequence.slice(0,5).map(x=>x.replace(/(?:[-]?[0-9]|l1)\.(?:wav|ogg)$/,'').split('/').at(-1))).size,5);
 assert.equal(sequence[0].endsWith('metal-0.wav'),true);assert.ok(sequence[4].includes('step_gravel_1.ogg'));
 bank.dispose();
});
test('enemy audible steps share the room send after spatial occlusion, without adding a loop',async()=>{
 const {createEnemyFoley}=await import('../dist/enemy-foley.js');
 const {ctx,nodes}=audioMock();ctx.decodeAudioData=async()=>({duration:.2});
 const roomSend=ctx.createGain(),floor=[];
 const foley=createEnemyFoley(ctx,{fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}),stepBank:{play:(s,o)=>floor.push({s,...o})}});
 await foley.load();
 const e={id:1,form:'seer',hp:50,x:5,z:0,elevation:0,grounded:true};
 const frame=()=>foley.update({listener:{x:0,y:1.55,z:0},actors:[e],blocked:()=>true,surfaceAt:()=> 'metal',reflection:roomSend});
 frame();e.x+=.85;ctx.tick(.1);frame();
 assert.equal(floor.length,1);assert.equal(floor[0].reflection,roomSend);assert.equal(floor[0].cutoff,780);
 assert.ok(nodes.some(n=>n.kind==='gain'&&n.connections.includes(roomSend)));
 assert.equal(foley.stats.flights,0);foley.mute();assert.equal(foley.stats.stepVoices,0);foley.dispose();
 roomSend.disconnect();assert.ok(nodes.every(n=>n.disconnected));
});
