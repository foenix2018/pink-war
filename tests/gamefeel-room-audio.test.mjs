import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioMock} from './audio-mock.mjs';
import {acousticRoomAt,ROOM_ACOUSTICS} from '../dist/room-acoustics.js';
import {updateLaserRoomAudio,disposeLaserAudio} from '../dist/laser-sound.js';
import {zoneMix} from '../dist/recorded-zone-audio.js';
const p={x:0,y:1.55,z:0},roof=(hx,hz,y=3)=>({kind:'service-room-roof',x:0,z:0,y,hx,hz,height:.3});
test('ceiling volumes identify outdoor, compact, corridor and hall',()=>{
 for(const [obstacles,kind] of [[[],'outdoor'],[[roof(3,3)],'compact'],[[roof(3,10)],'corridor'],[[roof(12,12,10)],'hall'],[[{...roof(3,3),kind:'wardrobe'}],'outdoor']])assert.equal(acousticRoomAt({obstacles},p),kind);
 assert.equal(acousticRoomAt({obstacles:[roof(2,2)]},{...p,x:3}),'outdoor');
});
test('two feedback-free taps per context, room changes throttled and disposed',()=>{
 const {ctx,nodes}=audioMock(),game={player:{x:0,z:0,elevation:0},obstacles:[roof(3,3)]};
 updateLaserRoomAudio(ctx,game);const taps=nodes.filter(n=>n.kind==='delay');assert.equal(taps.length,2);assert.deepEqual(taps.map(n=>n.delayTime.value),ROOM_ACOUSTICS.compact.delay);
 game.obstacles=[roof(12,12,10)];ctx.tick(.1);updateLaserRoomAudio(ctx,game);assert.deepEqual(taps.map(n=>n.delayTime.value),ROOM_ACOUSTICS.compact.delay);
 ctx.tick(.3);updateLaserRoomAudio(ctx,game);assert.deepEqual(taps.map(n=>n.delayTime.value),ROOM_ACOUSTICS.hall.delay);assert.equal(nodes.filter(n=>n.kind==='delay').length,2);
 for(const tap of taps)assert.ok(tap.connections.every(n=>n.kind==='gain'));
 disposeLaserAudio(ctx);assert.ok(taps.every(n=>n.disconnected));
});
test('world ambience turns consistently with campaign yaw, muffles behind geometry',()=>{
 const player={x:0,z:0,elevation:0},s=[{x:0,z:4,y:1.55,r:20,gain:1,id:'a',room:'hall'}];
 const mix=(yaw,o={})=>zoneMix(player,yaw,o,s,()=> 'hall',()=>true).sources[0];
 assert.ok(mix(Math.PI/2).pan<-.7);assert.ok(mix(-Math.PI/2).pan>.7);assert.ok(Math.abs(mix(0).pan)<.001);
 const hidden=mix(0,{obstacles:[{height:3}],trace:()=>.5});assert.equal(hidden.filter,850);assert.ok(hidden.level<mix(0).level*.3);
});
