import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import * as C7 from '../dist/m07-layout.js';
import * as C8 from '../dist/m08-layout.js';
import * as C9 from '../dist/m09-layout.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {M07_ENTRY_SENSORS,M07_SENSOR_DELAY} from '../dist/m07-entry-sensor-plan.js';
import {createM08Mission} from '../dist/m08-mission.js';
import {createM09Mission} from '../dist/m09-mission.js';

function validate(game,L,area,enemies,roster){
 assert.deepEqual(enemies.map(e=>e.form),roster);
 const t=L.createTraversal();
 for(const e of enemies){
  const pts=e.patrolRoute.points;
  assert.ok(Math.abs(e.elevation-t.height(e.x,e.z))<.035);
  for(let i=0;i<pts.length;i++){
   const [x,z]=pts[i],[nx,nz]=pts[(i+1)%pts.length],y=t.height(x,z);
   for(let j=0;j<=10;j++){
    const u=j/10,px=x+(nx-x)*u,pz=z+(nz-z)*u;
    assert.equal(L.areaAt(px,pz),area);
    assert.ok(Math.abs(t.height(px,pz)-y)<.45);
   }
   assert.equal(game.obstacles.some(b=>!b.walkableSurface&&segmentBox(
    {x,z,y:y+.55},{x:nx,z:nz,y:t.height(nx,nz)+.55},{...b,hx:b.hx+e.radius,hz:b.hz+e.radius})!==null),false);
  }
 }
}
function moved(game,e,n=30){
 const x=e.x,z=e.z;
 for(let f=0;f<n;f++)game.step(1/60,{});
 assert.ok(Math.hypot(x-e.x,z-e.z)>.22,e.form+' '+e.awareness);
}
const patrols=game=>game.enemies.filter(e=>e.patrolRoute);
test('07: trackside scouts stay on the forest ground and leave before the ford',()=>{
 const g=new ArenaGame(C7.buildCollisions(),()=>.5,C7.createTraversal(),'ghju');
 const m=createM07Mission({game:g,characterId:'ghju'});m.start();
 validate(g,C7,'sousbois',patrols(g),['stalker','scuttler']);
 moved(g,patrols(g)[0]);
 const go=(x,z)=>{Object.assign(g.player,{x,z,elevation:g.surfaceHeight(x,z)});m.update();};
 go(-72,40);assert.equal(m.stageId,'sousbois');
 assert.equal(m.alive('sousbois'),0,'outside all detectors no reinforcement');
 const sensor=M07_ENTRY_SENSORS[0];go(sensor.x,sensor.z);assert.equal(m.entrySensor,sensor.id);
 g.time+=M07_SENSOR_DELAY-.01;m.update();assert.equal(m.alive('sousbois'),0);
 g.time+=.02;m.update();assert.equal(m.alive('sousbois'),C7.ENCOUNTERS.sousbois.units.length);
 assert.equal(m.alive('sousbois'),6);
 m.restoreCheckpoint();assert.equal(patrols(g).length,2);assert.equal(m.alive('sousbois'),6);
 go(-35,14);assert.equal(m.stageId,'gue');assert.equal(patrols(g).length,0);
});
test('08: quay and tower sentries remain optional and separate from badge defenders',()=>{
 const g=new ArenaGame(C8.buildCollisions(),()=>.5,C8.createTraversal(),'lylu');
 const m=createM08Mission({game:g,characterId:'lylu'});m.start();
 validate(g,C8,'quai',patrols(g),['listener','stalker']);
 moved(g,patrols(g)[0]);
 Object.assign(g.player,{x:20,z:70,elevation:g.surfaceHeight(20,70)});m.update();
 assert.equal(m.stageId,'quai');assert.equal(m.alive('quai'),C8.ENCOUNTERS.quai.units.length);assert.equal(m.alive('quai'),5);
 m.restoreCheckpoint();assert.equal(patrols(g).length,4);assert.equal(m.alive('quai'),5);
 assert.equal(m.alive('rondesQuai'),2);assert.equal(m.alive('rondesTours'),2);
 for(const e of patrols(g).filter(e=>e.mission==='rondesTours')){
   assert.ok(e.patrolRoute.points.every(([x,z])=>C8.areaAt(x,z)==='quai'));
 }
 const i=C8.INTERACTIONS.find(i=>i.id==='badge');g.enemies=patrols(g);Object.assign(g.player,{x:i.x,z:i.z,elevation:i.y});
 assert.ok(m.interact());assert.equal(m.stageId,'ateliers');assert.equal(patrols(g).length,0);
});
test('09: the patrol is only on the elevated control terrace, never at the reunion checkpoint',()=>{
 const g=new ArenaGame(C9.buildCollisions(),()=>.5,C9.createTraversal(),'ghju');
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const m=createM09Mission({game:g,characterId:'ghju',storage});
 const resume=id=>{const stage=C9.STAGE_INDEX[id];storage.setItem('pink-wars-m09-checkpoint-v1-ghju',
  JSON.stringify({version:1,stage,done:C9.INTERACTIONS.slice(0,stage).map(i=>i.id)}));m.start({resume:true});};
 resume('meeting');assert.equal(patrols(g).length,0);
 resume('control');const units=patrols(g);validate(g,C9,'control',units,['listener']);
 assert.equal(units[0].elevation,44);moved(g,units[0]);
 assert.equal(m.alive('control'),0);
 resume('liberation');assert.equal(patrols(g).length,0);
});

test('10: HELIX exterior surveillance does not enter the lab or Bastion checkpoints',async()=>{
 const L=await import('../dist/m10-layout.js'),{createM10Mission}=await import('../dist/m10-mission.js');
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'lylu');
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const mission=createM10Mission({game,characterId:'lylu',storage});mission.start();
 const e=patrols(game)[0];
 validate(game,L,'esplanade',[e],['seer']);moved(game,e);
 const resume=id=>{const stage=L.STAGE_INDEX[id];storage.setItem('pink-wars-m10-checkpoint-v1-lylu',
  JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(i=>i.id)}));mission.start({resume:true});};
 for(const id of ['laboratoires','extraction']){
  resume(id);assert.equal(patrols(game).length,0);
 }
});
