import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {APARTMENT_DOOR,REFUGE_ARRIVAL,REFUGE_STATIONS,createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {hideoutRangeURL,hideoutURL,isRefugeRange} from '../dist/hideout-state.js';

const original=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
const layout=()=>{
 const world=structuredClone(original);
 replaceHideoutBathroom([],world);
 extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);
 return world;
};

test('The real player can go from the apartment to each refuge station and return on both stairs',()=>{
 const world=layout(),nav=createHideoutNavigation(world),doors=createHideoutDoorState(world);
 const game=new ArenaGame([...world.colliders,...doors.colliders],()=>.5,createRefugeTraversal());
 game.nextWave=Infinity;game.toSpawn=0;game.inHideout=true;game.invulnerable=Infinity;
 const player=game.player;
 function walk(to){
  const route=nav.path(player,to);
  assert.ok(route?.length,`Plan to ${to.id||'apartment'}`);
  for(const node of route){
   let reached=false;
   for(let frame=0;frame<1900;frame++){
    const dx=node.x-player.x,dz=node.z-player.z,d=Math.hypot(dx,dz);
    if(d<.19){reached=true;break;}
    const yaw=-Math.atan2(dx,-dz);
    doors.update(1/60,player,{moving:true});
    game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw});
    assert.ok(player.elevation>=-9.2-1e-5);
   }
   assert.ok(reached,`${to.id||'apartment'} at ${JSON.stringify(node)} from ${player.x},${player.z},${player.elevation}`);
  }
  assert.ok(Math.abs((to.elevation||0)-player.elevation)<.25,`${to.id||'apartment'} wrong floor`);
 }
 Object.assign(player,world.spawn);
 for(const station of REFUGE_STATIONS){walk(station);assert.ok(nav.inRoom(player,station.room));walk(world.spawn);}
 assert.ok(nav.free(REFUGE_ARRIVAL.x,REFUGE_ARRIVAL.z,REFUGE_ARRIVAL.elevation));
 assert.ok(nav.path(REFUGE_ARRIVAL,world.spawn));
 assert.equal(world.stations.filter(s=>s.id==='mission').length,1);
 assert.equal(world.stations.find(s=>s.id==='mission').room,'depart');
});

test('Apartment door is automatic, service doors stay latched until use and only respond on their floor',()=>{
 const doors=createHideoutDoorState(layout()),range=doors.states.find(s=>s.id==='aegis-range');
 const update=(x,z,elevation)=>{for(let i=0;i<36;i++)doors.update(1/60,{x,z,elevation},{moving:true});};
 update(APARTMENT_DOOR.x,APARTMENT_DOOR.z-1,0);
 assert.equal(doors.states.find(s=>s.id===APARTMENT_DOOR.id).open,1);
 update(range.x,range.z+1,range.y);
 assert.equal(range.open,0);assert.ok(range.leaves.every(b=>b.y===range.y));
 doors.open(range.id);update(range.x,range.z+1,range.y);
 assert.equal(range.open,1);
 assert.ok(range.leaves.every(b=>Math.abs(b.x-range.x)-b.hx>range.width/2));
});

test('The range and its return preserve hero and compatible renderer without arbitrary routes',()=>{
 const start=new URL(hideoutRangeURL({characterId:'lylu',renderer:'webgl'}),'https://pink-wars.test');
 assert.equal(start.pathname,'/index.html');assert.ok(isRefugeRange(start.searchParams));
 assert.equal(start.searchParams.get('character'),'lylu');assert.equal(start.searchParams.get('renderer'),'webgl');
 assert.equal(isRefugeRange(new URLSearchParams('mode=training')),false);
 assert.equal(hideoutURL({characterId:'lylu',renderer:'webgl',entrance:'range'}),'./planque.html?character=lylu&renderer=webgl&entrance=range');
});
