import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMissionFootfallAudio} from '../dist/mission-footfall-audio.js';
import {m01FootfallMaterial,m01AcousticRoom,m02FootfallMaterial,m02AcousticRoom,i2FootfallMaterial,i2AcousticRoom,creusetAcousticRoom,creusetFootfallMaterial} from '../dist/rebuilt-footfall-materials.js';
import {audioMock} from './audio-mock.mjs';
const actor=(x=0,z=0,elevation=0)=>({x,z,elevation,grounded:true,crouched:false,verticalSpeed:0});
function harness(){
 const events=[],counts={loads:0,pause:0,dispose:0},wet={},rooms=[];
 const audio=createMissionFootfallAudio({surfaces:['metal','wood'],makeBank:(ctx,opts)=>{
  assert.deepEqual(opts.surfaces,['metal','wood']);
  return {load(){counts.loads++;},play(material,o){events.push({material,...o});return true;},pause(){counts.pause++;},dispose(){counts.dispose++;},stats:()=>({loaded:8})};
 },reflection:(ctx,g)=>{rooms.push(g.acousticRoomAt(g.player));return wet;}});
 const {ctx}=audioMock();return {audio,ctx,events,counts,wet,rooms};
}
test('no audio context created or bank read until the existing gesture unlocks it',()=>{
 const {audio,ctx,counts,events}=harness(),p=actor();
 for(let i=0;i<60;i++){p.x+=.05;audio.update(1/60,p,{surface:'metal'});}
 assert.equal(audio.stats().sound,'locked');assert.equal(events.length,0);assert.equal(counts.loads,0);
 audio.unlock(ctx);audio.unlock(ctx);assert.equal(counts.loads,1);
 for(let i=0;i<=60;i++){p.x+=.05;audio.update(1/60,p,{surface:'metal',room:'hall'});}
 assert.equal(events.length,3);assert.equal(audio.stats().steps,3);assert.equal(audio.stats().lastSurface,'metal');
});
test('idle position still updates acoustic space, samples only on actual movement and mute resets',()=>{
 const {audio,ctx,counts,events,rooms,wet}=harness(),p=actor();
 audio.unlock(ctx);audio.update(.05,p,{room:'compact',surface:'metal'});
 for(let i=0;i<30;i++)audio.update(.05,p,{room:'hall',surface:'metal'});
 assert.equal(events.length,0);assert.equal(rooms.at(-1),'hall');
 for(let i=0;i<20;i++){p.x+=.15;audio.update(.05,p,{room:'hall',surface:'metal'});}
 assert.equal(events.length,3);assert.ok(events.every(e=>e.reflection===wet&&e.destination===ctx.destination));
 audio.update(.05,p,{active:false});audio.update(.05,p,{active:false});assert.equal(counts.pause,1);
 p.x+=10;audio.update(.05,p,{surface:'wood'});assert.equal(events.length,3);
});
test('jump, lift and grappling never play accumulated contacts; one landing',()=>{
 const {audio,ctx,events}=harness(),p=actor();audio.unlock(ctx);audio.update(.025,p);
 for(let i=0;i<24;i++){p.x+=.075;p.grounded=false;p.verticalSpeed=i<12?4:-5;audio.update(.025,p,{surface:'metal'});}
 p.grounded=true;p.verticalSpeed=0;audio.update(.025,p,{surface:'metal'});
 assert.equal(events.length,1);assert.equal(events[0].landing,true);assert.equal(audio.stats().landings,1);
 for(let i=0;i<24;i++){p.z+=.075;audio.update(.025,p,{onLift:true});}
 for(let i=0;i<24;i++){p.z+=.075;audio.update(.025,p,{suppressed:true});}
 assert.equal(events.length,1);
});
test('context replacement disposes old samples and reloads one bank',()=>{
 const {audio,ctx,counts}=harness();audio.unlock(ctx);const next=audioMock().ctx;audio.unlock(next);
 assert.equal(counts.dispose,1);assert.equal(counts.loads,2);
});
test('N1 materials distinguish exterior streets, hangar, A3 paving and lift; acoustics respect rooms',()=>{
 assert.equal(m01FootfallMaterial('cour',actor()),'tarmac');
 assert.equal(m01FootfallMaterial('hangar',actor()),'concrete');
 assert.equal(m01FootfallMaterial('a3',actor()),'concrete');
 assert.equal(m01FootfallMaterial('serre',actor(116.5,-16.6)),'metal');
 assert.equal(m01AcousticRoom('station',actor(0,-5)),'corridor');
 assert.equal(m01AcousticRoom('station',actor(-7,-5)),'compact');
 assert.equal(m01AcousticRoom('hangar',actor()),'hall');
 assert.equal(m01AcousticRoom('a3',actor(115,-97)),'compact');
 assert.equal(m01AcousticRoom('a3',actor(115,-90)),'outdoor');
});
test('N2 acoustic and surface boundaries distinguish actual stair deck from street below',()=>{
 assert.equal(m02FootfallMaterial('arrivee',actor(43,92)),'metal');
 assert.equal(m02FootfallMaterial('arrivee',actor(26,92)),'concrete');
 assert.equal(m02FootfallMaterial('radio',actor(32,82.6)),'carpet');
 assert.equal(m02FootfallMaterial('radio',actor(36,86)),'wood');
 assert.equal(m02FootfallMaterial('rueS',actor(0,-18,12)),'metal');
 assert.equal(m02FootfallMaterial('rueS',actor(0,-18,0)),'tarmac');
 assert.equal(m02FootfallMaterial('rueN',actor(10,30)),'stone');
 assert.equal(m02FootfallMaterial('marche',actor(0,84.05)),'metal');
 assert.equal(m02AcousticRoom('tour',actor(0,-88)),'hall');
 assert.equal(m02AcousticRoom('cour',actor(-5,-66)),'corridor');
 assert.equal(m02AcousticRoom('cour',actor(0,-77)),'outdoor');
});
test('I2 uses authored concrete and tread floors; Creuset distinguishes hall and tight descent',()=>{
 assert.deepEqual([0,1,2,3,4].map(i2FootfallMaterial),['concrete','concrete','metal','concrete','concrete']);
 assert.equal(i2AcousticRoom(0),'outdoor');assert.equal(i2AcousticRoom(3),'compact');
 assert.equal(creusetAcousticRoom(0),'corridor');assert.equal(creusetAcousticRoom(6),'hall');
});

test('Creuset feet distinguish actual concrete from stairs, foundry bridge, circular grate and lift',()=>{
 assert.equal(creusetFootfallMaterial(0,actor(0,3)),'concrete');
 assert.equal(creusetFootfallMaterial(0,actor(0,12)),'metal');
 assert.equal(creusetFootfallMaterial(2,actor(0,110)),'metal');
 assert.equal(creusetFootfallMaterial(2,actor(4,110)),'concrete');
 assert.equal(creusetFootfallMaterial(3,actor(0,177)),'metal');
 assert.equal(creusetFootfallMaterial(3,actor(5,160)),'concrete');
 assert.equal(creusetFootfallMaterial(5,actor(23,233,6)),'metal');
 assert.equal(creusetFootfallMaterial(5,actor(23,211,6)),'concrete');
 assert.equal(creusetFootfallMaterial(6,actor(14,306)),'metal');
 assert.equal(creusetFootfallMaterial(6,actor(20,306)),'concrete');
 assert.equal(creusetFootfallMaterial(7,actor(0,369.6,4)),'metal');
});

test('I1 actual stamped footprints and dust index share the cadence without an audio context',async()=>{
 const T=await import('../dist/vendor/three.module.min.js');
 const {createTracks}=await import('../dist/m21-sand-steps.js');
 const drawing={translate(){},save(){},rotate(){},beginPath(){},roundRect(){},fill(){},restore(){}};
 const old=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>drawing})};
 try{
  const tracks=createTracks(T,new T.Scene(),()=>0),p=actor();let events=[];
  for(let i=0;i<121;i++){p.x=i*.05;const hit=tracks.step(p,0,1/60,true);if(hit)events.push(hit);}
  assert.equal(tracks.count,7);assert.equal(events.length,7);
  assert.deepEqual(events.slice(0,4).map(e=>e.foot),[1,2,1,2]);
  const n=tracks.count;for(let i=0;i<20;i++){p.z+=.05;p.grounded=false;p.verticalSpeed=-5;assert.equal(tracks.step(p,0,1/60,true),null);}
  p.grounded=true;p.verticalSpeed=0;assert.equal(tracks.step(p,0,1/60,true).kind,'landing');assert.equal(tracks.count,n);
  tracks.reset();p.x=30;assert.equal(tracks.step(p,0,1/60,true),null);assert.equal(tracks.count,n);
  tracks.reset(true);assert.equal(tracks.count,0);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});

test('official independent entry points keep the same HUD and install the new foley adapter',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const [html,module] of [['niveau1bis.html','m01bis-play.js'],['niveau2.html','m02bis-play.js'],['niveau2bis.html','m02bis-play.js'],['creuset-des-cendres.html','m01-creuset-play.js'],['interlude2.html','i2-play.js'],['niveau21.html','niveau21.js']]){
  const src=readFileSync(new URL('../dist/'+module,import.meta.url),'utf8'),page=readFileSync(new URL('../dist/'+html,import.meta.url),'utf8');
  assert.ok(page.includes(module)&&page.includes('-pas-1'),html);
  assert.match(src,/mountCombatHud/,module);
  if(module==='niveau21.js'){assert.match(src,/tracks\.step\(p,yaw,dt/);assert.match(src,/footfallReflection\(audio,game\)/);}
  else {assert.match(src,/footfalls\.update\(dt,/);assert.match(src,/footfalls\.unlock\(/);assert.match(src,/footfalls\.reset\(\)/);}
 }
});
