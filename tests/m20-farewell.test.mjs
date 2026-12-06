import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {FAREWELL_DURATION,FAREWELL_LINES,QUIET_RELAYS,CORE,farewellCamera,farewellPhase,farewellPose} from '../dist/m20-farewell-rules.js';
import {ENDING} from '../dist/m20-story.js';
import * as L from '../dist/m20-layout.js';

test('Blender heart is an optimized original four-material GLB',()=>{
 const b=readFileSync(new URL('../dist/assets/m20-convergence/noyau-convergence.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
 assert.ok(b.length<240000);
 const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(d.meshes.length,4);assert.equal(d.materials.length,4);
 assert.equal(d.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+d.accessors[p.indices].count/3,0),4728);
});

test('both colors reach the heart, where the voice and light are cut without a camera discontinuity',()=>{
 assert.ok(FAREWELL_LINES.length>=10&&FAREWELL_DURATION>FAREWELL_LINES.at(-1)[0]+3);
 assert.equal(farewellPhase(14),'contact');assert.equal(farewellPhase(34),'transfert');
 assert.equal(farewellPhase(38),'dissolution');assert.equal(farewellPhase(42),'hors-ligne');
 const dist=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
 for(const sign of [-1,1]){
  const end=farewellPose(40,sign);
  assert.ok(dist(end,[CORE.x,CORE.y,CORE.z])<.15);
  for(let t=0;t<42;t+=.05){
   assert.ok(dist(farewellPose(t,sign),farewellPose(t+.05,sign))<.069);
   assert.ok(dist(farewellCamera(t).eye,farewellCamera(t+.05).eye)<.08);
  }
 }
 assert.doesNotMatch(ENDING.text.ghju,/laser|pixel|enfant/i);
 assert.doesNotMatch(ENDING.text.lylu,/laser|pixel|enfant/i);
});
function replaySetup(){
 const key='pink-wars-preview-m20-checkpoint-v1-ghju',data=new Map(),plays=[];
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');
 const mk=()=>createM20Mission({game:g,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},hooks:{say:id=>plays.push(id)}});
 const set=(name,patch={})=>{const stage=L.INTERACTIONS.findIndex(x=>x.id===name);data.set(key,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),reads:[],...patch}));};
 const at=s=>Object.assign(g.player,{x:s.face.x,z:s.face.z,elevation:s.y,grounded:true,verticalSpeed:0});
 return {g,data,plays,set,mk,at,key};
}
test('quiet controls, progress and absence survive reloading a post-closure checkpoint',()=>{
 const {g,data,plays,set,mk,at,key}=replaySetup();set('s8-0');
 let m=mk();m.start({resume:true});
 assert.equal(m.inSilence,true);assert.equal(g.nanoEmitterUnavailable,true);
 assert.equal(m.quietIndex,0);assert.equal(g.enemies.length,0);assert.deepEqual(plays,[]);
 const ex=L.objectiveStations().find(p=>p.id==='s8-0');
 at(ex);assert.equal(m.available(ex.id),false);assert.equal(m.interact(),null);
 for(const [i,relay] of QUIET_RELAYS.entries()){
  assert.ok(g.obstacles.some(c=>c.id===relay.id));
  assert.equal(L.groundSample(relay.face.x,relay.face.z),relay.y);
  at(relay);assert.equal(m.interact()?.id,relay.id);
  assert.equal(m.quietRelay.remaining,relay.delay);
  g.time+=relay.delay+.01;m.update();
  assert.equal(m.quietIndex,i+1);
  assert.equal(JSON.parse(data.get(key)).quietIndex,i+1);
  m=mk();m.start({resume:true});
  assert.equal(m.quietIndex,i+1);assert.equal(m.inSilence,true);assert.deepEqual(plays,[]);
 }
 at(ex);assert.equal(m.interact(),null);m.update();assert.equal(m.stageId,'extract');
});
test('old saves that already reached the terrace do not repeat relays',()=>{
 const {set,mk,plays,g}=replaySetup();set('extract');
 const m=mk();m.start({resume:true});assert.equal(m.quietIndex,2);assert.equal(m.inSilence,true);assert.equal(g.nanoEmitterUnavailable,true);
 assert.deepEqual(plays,[]);assert.ok(m.available('extract'));
});
