import {rearForumPosts} from '../dist/aegis-lanterns.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,refugeStationAction} from '../dist/aegis-refuge-layout.js';
import {refugeRoom,refugeSurface} from '../dist/aegis-refuge-acoustics.js';
import {RESIDENT_DOORS,RESIDENT_REST,RESIDENT_BUNKS,RESIDENT_DECK,avoidResidentThreshold} from '../dist/aegis-lylu-dorm-layout.js';

function setup(){
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);return l;
}
test('the restored lower wing is under LYLU, not inside the private upstairs suite',()=>{
 const l=setup(),t=createRefugeTraversal(),door=createHideoutDoorState(l);
 assert.equal(RESIDENT_BUNKS.length*2,8);
 const bench=l.colliders.find(x=>x.id==='vestiaire-banc');
 const lockers=l.colliders.find(x=>x.id==='vestiaire-casiers');
 assert.ok(bench&&bench.hx<.25&&bench.x+bench.hx<-11.8);
 assert.ok(lockers,'the vestiaire lockers must exist');
 // Front handles protrude 9 cm from the footprint; keep 20 cm beyond them.
 const free=lockers.z-lockers.hz-.09-(bench.z+bench.hz);
 assert.ok(free>=.20,'keep a real gap between locker fittings and the bench: '+free);
 const front=RESIDENT_DOORS[0];assert.ok(rearForumPosts().every(x=>Math.abs(x-front.x)>=front.width/2+.19));
 assert.ok(Math.abs(avoidResidentThreshold(-6)-front.x)>front.width/2+.19);
 assert.equal(t.height(-8.1,-.46,0,.2),0);
 assert.equal(t.height(-8.1,-.46,0,-4),RESIDENT_DECK.y);
 assert.equal(refugeStationAction(RESIDENT_REST.id),'rest');
 assert.equal(refugeRoom(RESIDENT_REST),'resident-dorm');
 assert.equal(refugeSurface(RESIDENT_REST),'carpet');
 assert.equal(refugeRoom({x:-10,z:7.8,elevation:-4.6}),'resident-sanitary');
 assert.equal(refugeSurface({x:-10,z:7.8,elevation:-4.6}),'concrete');
 for(const d of RESIDENT_DOORS){
  const found=door.states.find(r=>r.id===d.id);assert.ok(found);
  assert.equal(found.open,0);assert.ok(found.leaves.every(m=>!m.noCollision));
  for(let i=0;i<40;i++)door.update(1/60,{x:d.x,z:d.z,elevation:0},{moving:true});
  assert.equal(found.open,0,'upstairs feet cannot open lower doors');
  for(let i=0;i<40;i++)door.update(1/60,{x:d.x,z:d.z,elevation:-4.6},{moving:true});
  assert.equal(found.open,1);
 }
});
test('GHJU and LYLU can reach the lower dorm and washroom and exit without jumping',()=>{
 for(const hero of ['ghju','lylu']){
  const l=setup(),nav=createHideoutNavigation(l),doors=createHideoutDoorState(l);
  const game=new ArenaGame([...l.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
  Object.assign(game.player,l.spawn);game.nextWave=Infinity;game.invulnerable=Infinity;game.inHideout=true;game.toSpawn=0;
  const p=game.player;
  for(const to of [{x:-6.22,z:14.82,elevation:-4.6},{x:-9.95,z:11,elevation:-4.6},RESIDENT_REST,{x:-9.40,z:7.74,elevation:-4.6},{x:-6.23,z:14.82,elevation:-4.6},l.spawn]){
   const route=nav.path(p,to);assert.ok(route?.length,JSON.stringify({to,p}));
   for(const node of route){
    let reached=false;
    for(let frame=0;frame<1450;frame++){
     const x=node.x-p.x,z=node.z-p.z,dist=Math.hypot(x,z);
     if(dist<.19){reached=true;break;}
     const y=p.elevation,yaw=-Math.atan2(x,-z);
     doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,dist/.4),yaw,moveYaw:yaw});
     assert.ok(Math.abs(y-p.elevation)<.35,JSON.stringify({node,p,hero}));
    }
    assert.ok(reached,JSON.stringify({to,node,p,hero}));
   }
   assert.ok(Math.abs(p.elevation-(to.elevation||0))<.2);
   assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.34,JSON.stringify({to,p,hero}));
  }
 }
});
