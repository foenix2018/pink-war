import {campaignPortalSites} from '../dist/campaign-arrivals.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ENCOUNTERS} from '../dist/m01-extension-layout.js';
import {canOccupy} from '../dist/m01bis-world.js';
import {createGeneratorDefense,generatorSites} from '../dist/m01bis-defense-play.js';
test('both canonical generator groups are remapped to playable floors in the rebuilt station',()=>{
 for(const id of ['nid','nid2']){
  assert.deepEqual(generatorSites(id).map(s=>s.form),ENCOUNTERS[id].units.map(s=>s.form));
  assert.ok(generatorSites(id).every(s=>canOccupy(s.x,s.z,.85)));
 }
});
test('generator runs 30 seconds, repels both launches, and continues as the player walks away',()=>{
 let done=0;const api=createGeneratorDefense({T,hero:'ghju',scene:new T.Scene(),done:()=>done++});
 assert.ok(api.start());assert.equal(api.hold.total,30);
 const p={x:-3,z:-22,yaw:0};const aim=()=>({origin:{x:p.x,y:1.68,z:p.z},direction:{x:0,y:0,z:-1}});
 const tick=t=>{api.game.time=t;api.update(p,.016,false,aim);};
 tick(2.9);assert.equal(api.game.enemies.length,0);
 tick(3.1);assert.deepEqual(api.game.enemies.map(e=>e.form),ENCOUNTERS.nid.units.map(e=>e.form));
 p.x=0;p.z=15;tick(16.1);assert.ok(api.game.enemies.some(e=>e.form==='listener'));
 tick(30.1);assert.equal(api.hold,null);assert.equal(done,1);
});

test('VEILLE-4 restoration schedules its three canonical waves and a final defense at the archive exit',async()=>{
 const {createArchivesDefense}=await import('../dist/m01bis-defense-play.js');
 let done=0;const api=createArchivesDefense({T,hero:'lylu',scene:new T.Scene(),done:()=>done++});
 assert.ok(api.start());assert.equal(api.hold.total,75);
 const p={x:115.3,z:-45.77,yaw:0};const aim=()=>({origin:{x:p.x,y:1.68,z:p.z},direction:{x:0,y:0,z:-1}});
 const tick=t=>{api.game.time=t;api.update(p,.016,false,aim);};
 for(const [t,i] of [[4,1],[30,2],[52,3]]){
  tick(t+.1);tick(t+.2);assert.ok(campaignPortalSites(api.game).length<=2);assert.ok(api.game.enemies.some(e=>e.arrivalPending),'renforts annoncés par un portail');tick(t+3.5);
  assert.deepEqual(api.game.enemies.filter(e=>e.extension==='copie'+i).map(e=>e.form),ENCOUNTERS['copie'+i].units.map(e=>e.form));
  api.game.enemies=[];
 }
 tick(75.1);assert.equal(api.hold,null);assert.equal(done,1);
 assert.deepEqual(api.game.enemies.map(e=>e.form),ENCOUNTERS.sortie.units.map(e=>e.form));
});
