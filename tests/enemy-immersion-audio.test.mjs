import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {audioMock} from './audio-mock.mjs';
import {ENEMY_AUDIO,enemySpatialMix} from '../dist/enemy-audio-profiles.js';
import {createEnemyFoley} from '../dist/enemy-foley.js';
import {COMBAT_SAMPLES,loadCombatSamples,playEnemyEvent,stopEnemyShots,setLaserAudioEnabled} from '../dist/laser-sound.js';

const eye={x:0,y:1.55,z:0};
const formIds=['seer','sentinel','se04','synth','stalker','sp09','spectre','bulwark','brute','listener','scuttler','probe','rec04','rec02','turret','bastion','sensor'];
function fixture(){
 const f=audioMock();
 f.ctx.decodeAudioData=async b=>({duration:.24,id:new Uint8Array(b)[0]});
 const fetchFile=async url=>({ok:true,arrayBuffer:async()=>new Uint8Array([Math.max(0,Object.values(COMBAT_SAMPLES).indexOf(url))]).buffer});
 return {...f,fetchFile};
}
test('distinct chassis signatures; orientation, distance, height and cover affect the mix',()=>{
 assert.deepEqual(Object.keys(ENEMY_AUDIO),formIds);
 assert.equal(new Set(Object.values(ENEMY_AUDIO).map(p=>p.pitch)).size,formIds.length);
 const source={x:7,y:1.5,z:0},open=enemySpatialMix(source,eye,0,30);
 assert.ok(open.pan>.85);
 assert.ok(enemySpatialMix(source,eye,Math.PI,30).pan<-.85);
 const wall=enemySpatialMix(source,eye,0,30,true);
 assert.equal(wall.cutoff,780);assert.ok(wall.gain<open.gain*.4);
 assert.ok(enemySpatialMix({...source,y:15},eye,0,30).gain<open.gain);
 assert.equal(enemySpatialMix({...source,x:32},eye,0,30),null);
});
test('ground foley needs ground travel, uses source surface, respects walls, pause and teleport',async()=>{
 const f=fixture(),floors=[],foley=createEnemyFoley(f.ctx,{fetchFile:f.fetchFile,stepBank:{play:(...args)=>floors.push(args)}});
 const e={id:1,form:'seer',hp:50,x:5,z:1,elevation:0,grounded:true};
 const frame=(args={})=>{f.ctx.tick(.08);foley.update({listener:eye,actors:[e],blocked:()=>true,surfaceAt:()=> 'metal',...args});};
 await foley.load();frame();frame();assert.equal(floors.length,0);
 e.x+=.85;frame();assert.equal(floors[0][0],'metal');assert.equal(floors[0][1].cutoff,780);assert.ok(floors[0][1].panValue>0);
 e.x+=8;frame();assert.equal(floors.length,1);
 e.grounded=false;e.x+=.9;frame();assert.equal(floors.length,1);
 e.grounded=true;e.arrivalPending=true;frame();assert.equal(floors.length,1);
 foley.mute();assert.equal(foley.stats.stepVoices,0);
 foley.dispose();assert.ok(f.nodes.every(n=>n.disconnected));
});
test('flight sounds track up to two units and disappear on destruction, pause or suspension',async()=>{
 const f=fixture(),foley=createEnemyFoley(f.ctx,{fetchFile:f.fetchFile});await foley.load();
 const left={id:1,form:'probe',hp:100,x:-4,z:0,elevation:6};
 const right={id:'rec04',form:'rec04',hp:100,x:4,z:0,elevation:6,motionX:4};
 const far={id:3,form:'probe',hp:100,x:14,z:0,elevation:8};
 const frame=()=>foley.update({listener:eye,actors:[left,far],extras:[right]});
 frame();assert.equal(foley.stats.flights,2);
 const pans=f.nodes.filter(n=>n.kind==='pan');
 assert.ok(Math.min(...pans.map(n=>n.pan.value))<0);assert.ok(Math.max(...pans.map(n=>n.pan.value))>0);
 const starts=f.calls.starts;frame();assert.equal(f.calls.starts,starts);
 left.rotorDestroyed=[true,true,true,true];frame();f.ctx.tick(.18);frame();
 assert.equal(foley.stats.flights,2);assert.equal(f.calls.starts,starts+1);
 f.ctx.state='suspended';frame();assert.equal(foley.stats.flights,0);assert.ok(f.nodes.every(n=>n.disconnected));
});
test('actual shot events can overlap; voice limit, spatial occlusion and independent pause apply',async()=>{
 const f=fixture();await loadCombatSamples(f.ctx,f.fetchFile);
 const game={player:{x:0,z:0,elevation:0},blocked:()=>true};
 const emit=(form,id,type='enemy-shot')=>playEnemyEvent(f.ctx,{type,form,id,x:id%2?7:-7,y:1.5,z:-2},{game});
 assert.equal(emit('seer',1),true);assert.equal(emit('probe',2),true);
 assert.equal(emit('brute',3,'enemy-melee'),true);assert.equal(emit('probe',4,'probe-charge'),true);
 assert.equal(emit('probe',5,'spawn'),false);
 assert.ok(f.nodes.some(n=>n.kind==='filter'&&n.frequency.value===780));
 for(let i=5;i<10;i++)assert.equal(emit('se04',i),true);
 assert.equal(emit('se04',10),false);
 stopEnemyShots(f.ctx);assert.equal(emit('seer',11),true);
 setLaserAudioEnabled(f.ctx,false);assert.equal(emit('seer',12),false);
});
test('wiring covers N01 to N20, common game modes, independent XR and keeps N20 silence',()=>{
 const modules=['vesper-combat','level2-test','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6)),'game','at-home','couronne-helix'];
 for(const n of modules){
  const js=readFileSync(new URL('../dist/'+n+'.js',import.meta.url),'utf8');
  assert.match(js,/playEnemyEvent\(/,n);assert.match(js,/enemyContext:/,n);
 }
 assert.match(readFileSync(new URL('../dist/niveau20.js',import.meta.url),'utf8'),/!mission\.inSilence\)playEnemyEvent/);
});
test('AAC engine assets match their permissive credits, encoding and download budget',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../dist/audio/cc0-machinery/enemy-audio-manifest.json',import.meta.url)));
 assert.equal(manifest.length,2);
 for(const a of manifest){
   const b=readFileSync(new URL('../dist/audio/cc0-machinery/'+a.file,import.meta.url));
   assert.equal(b.toString('ascii',4,8),'ftyp');assert.ok(b.length<40000);assert.equal(a.license,'CC0-1.0');
   assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
 }
});
