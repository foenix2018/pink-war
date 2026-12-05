import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {audioMock} from './audio-mock.mjs';
import {WEAPONS} from '../dist/game-logic.js';
import {COMBAT_SAMPLES,LASER_PROFILES,loadCombatSamples,playLaserShot,playerShotSoundId} from '../dist/laser-sound.js';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('all player weapon slots have one dedicated shot profile or the dedicated saber engine',()=>{
 const ids=WEAPONS.map(w=>w.id);
 for(const id of ids)if(id!=='aurora')assert.ok(Object.hasOwn(LASER_PROFILES,id),id);
 assert.match(read('saber-sound.js'),/export function createSaberSound/);
 assert.match(read('arc-fx.js'),/arc-shot/);
 const tuples=ids.filter(id=>id!=='aurora').map(id=>JSON.stringify(LASER_PROFILES[id]));
 assert.equal(new Set(tuples).size,tuples.length);
 assert.equal(playerShotSoundId({weapon:'groza40',launcher:true}),'groza40-launch');
 assert.equal(playerShotSoundId({weapon:'groza40'}),'groza40');
 assert.equal(playerShotSoundId({weapon:'r9',launcher:true}),'r9');
});
test('GROZA launch and rifle use different recordings and VX-9 DUO follows the actual hand',async()=>{
 const f=audioMock(),paths=Object.values(COMBAT_SAMPLES);
 f.ctx.decodeAudioData=async b=>({duration:.6,id:new Uint8Array(b)[0]});
 await loadCombatSamples(f.ctx,async path=>({ok:true,arrayBuffer:async()=>new Uint8Array([paths.indexOf(path)]).buffer}));
 function shot(data){
  const n=f.nodes.length;assert.equal(playLaserShot(f.ctx,data,1),true);
  const added=f.nodes.slice(n);f.ctx.tick(.9);return added;
 }
 function firstRecording(nodes){
  return nodes.find(x=>x.kind==='buffer'&&Number.isInteger(x.buffer?.id)).buffer.id;
 }
 assert.equal(firstRecording(shot({weapon:'groza40'})),paths.indexOf(COMBAT_SAMPLES['automatic-shot']));
 assert.equal(firstRecording(shot({weapon:'groza40',launcher:true})),paths.indexOf(COMBAT_SAMPLES['shotgun-body']));
 assert.ok(shot({weapon:'duor9',hand:'left'}).some(n=>n.kind==='pan'&&n.pan.value<0));
 assert.ok(shot({weapon:'duor9',hand:'right'}).some(n=>n.kind==='pan'&&n.pan.value>0));
 assert.equal(playLaserShot(f.ctx,'aurora'),false);
});
test('production campaign, arena, stand and independent XR keep event context for the mix',()=>{
 const chapters=['vesper-combat','level2-test','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6)),'couronne-helix'];
 for(const n of chapters)assert.match(read(n+'.js'),/playLaserShot\(audio(?:Ctx)?,(?:event|e),(?:event|e)\.power/,n);
 assert.match(read('game.js'),/weaponShotSound\(event, event\.power\)/);
 assert.match(read('at-home.js'),/playLaserShot\(audio,event,event\.power\)/);
});
