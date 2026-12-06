import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20BisMission,m20BisSaveKey} from '../dist/m20bis-mission.js';
import {M20_DRONE_PRESETS} from '../dist/m20-drone-presets.js';
import {HALL} from '../dist/m20-lab-plan.js';
import {FAREWELL_DURATION,QUIET_RELAYS} from '../dist/m20-farewell-rules.js';
import * as L from '../dist/m20-layout.js';

test('independent level uses the canonical hall and nine physical floors, with ten review scenes',()=>{
 assert.equal(HALL.x1-HALL.x0,356);assert.equal(HALL.z1-HALL.z0,250);assert.equal(HALL.bays,15);
 assert.equal(L.FLOORS.length,9);assert.equal(M20_DRONE_PRESETS.length,10);
 assert.deepEqual(M20_DRONE_PRESETS.filter(x=>x.quiet).map(x=>x.name),['Le passage silencieux','Aube nouvelle']);
 assert.equal(M20_DRONE_PRESETS[9].dawn,true);
});
test('all canonical objectives run in 20 bis, with 42-second farewell, two relays and isolated saves',()=>{
 const campaign='pink-wars-m20-checkpoint-v1-ghju',preview='pink-wars-preview-m20-checkpoint-v1-ghju',last='pink-wars-last-cleared';
 const original=new Map([[campaign,'campaign untouched'],[preview,'preview untouched'],[last,'19']]);
 const data=new Map(original), writes=[];const key=m20BisSaveKey('ghju');
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>{writes.push(k);data.set(k,v)},removeItem:k=>{writes.push(k);data.delete(k)}};
 const mk=()=>createM20BisMission({game:g,storage});let m=mk();m.start({resume:true});
 const at=s=>Object.assign(g.player,{x:s.face.x,z:s.face.z,elevation:s.y,grounded:true,verticalSpeed:0});
 let encountered=0;
 for(const station of L.objectiveStations()){
  assert.equal(m.stageId,station.id);
  if(station.id==='s8-0'){
   assert.equal(m.inSilence,true);assert.equal(g.enemies.length,0);assert.equal(g.nanoEmitterUnavailable,true);
   for(const [i,r] of QUIET_RELAYS.entries()){
    at(r);assert.equal(m.interact()?.id,r.id);g.time+=r.delay+.01;m.update();
    m=mk();m.start({resume:true});assert.equal(m.quietIndex,i+1);assert.equal(m.inSilence,true);
   }
  }
  encountered+=g.enemies.length;g.enemies=[];at(station);assert.equal(m.interact()?.id,station.id);
  if(m.hold){
   const {total}=m.hold;
   g.time+=total*.56;m.update();encountered+=g.enemies.length;g.enemies=[];
   g.time+=total+.01;m.update();
  }
  if(station.id==='s7-2'){
   assert.ok(m.farewell.active);g.time+=FAREWELL_DURATION-.12;m.update();assert.ok(m.farewell.active);
   g.time+=.13;m.update();assert.equal(m.inSilence,true);
  }
 }
 assert.ok(encountered>25);assert.equal(m.completed,true);assert.ok(writes.length>20);
 assert.ok(writes.every(k=>k===key));assert.equal(data.has(key),false);assert.deepEqual(data,original);
 assert.notEqual(m20BisSaveKey('lylu'),key);
});
