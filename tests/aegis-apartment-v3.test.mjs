import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout,createRefugeTraversal,REFUGE_MISSION_ARRIVAL} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {COMPANION_DOCKS} from '../dist/aegis-companion-docks.js';
import {APARTMENT_V3_DOORS,APARTMENT_V3_SUITE_DOORS,APARTMENT_V3_FIXTURES,installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {outfitReturnStation} from '../dist/hideout-nano-chambers.js';
function layout(hero){
 const l=JSON.parse(fs.readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);
 return installApartmentV3(l,{hero});
}
test('V3 keeps the actual archives desk and the original Gaby/Cara docks and prompt positions',()=>{
 const l=layout('lylu'),desk=l.colliders.find(x=>x.kind==='table des archives');
 assert.deepEqual([desk.x,desk.z,desk.hx,desk.hz],[0,-8,2.015,.7150000000000001]);
 assert.deepEqual(l.showcase.companions.map(({x,z})=>[x,z]),COMPANION_DOCKS.map(({x,z})=>[x,z]));
 assert.deepEqual(l.stations.filter(x=>['archive','charge-gaby','charge-cara'].includes(x.id)).map(({id,x,z})=>[id,x,z]),[['archive',0,-6.1],['charge-gaby',-2.2,9],['charge-cara',2.2,9]]);
 assert.equal(l.stations.find(x=>x.id==='rest').room,'suite-lylu');
 assert.equal(layout('ghju').stations.find(x=>x.id==='rest').room,'suite-ghju');
 assert.deepEqual(REFUGE_MISSION_ARRIVAL,{x:23.55,z:22.45,elevation:-9.2,yaw:Math.PI});
});
test('all V3 stations and gym exercises have a continuous interior route',()=>{
 const l=layout('ghju'),n=createHideoutNavigation(l);
 const wanted=['rest-ghju','rest-lylu','bath-ghju','bath-lylu','gym-access','workshop','robots','weapons','outfits','archive','apartment-tv','outfit-lockers','charge-gaby','charge-cara'];
 const targets=[...wanted.map(id=>l.stations.find(s=>s.id===id)),...l.fitnessEquipment.map(e=>({...e,y:0})),...['ghju','lylu'].map(h=>outfitReturnStation(l,h))];
 for(const s of targets){
  assert.ok(s?.id,s);
  const route=n.path(l.spawn,s);
  assert.ok(n.free(s.x,s.z,s.y),s.id+' ends in furniture');
  assert.ok(route?.length,s.id+' disconnected');
  assert.ok(route.every(p=>Math.abs(p.x)<10.85&&p.z<11.45),s.id+' leaves the apartment');
  assert.ok(Math.hypot(route.at(-1).x-s.x,route.at(-1).z-s.z)<.38,s.id+' ends short');
 }
 for(const d of [...APARTMENT_V3_DOORS,...APARTMENT_V3_SUITE_DOORS])assert.ok(n.free(d.x,d.z),d.id+' is blocked');
 for(const d of APARTMENT_V3_SUITE_DOORS){
  const a={x:d.x-.74,z:d.z,y:0};assert.ok(n.path(l.spawn,a)?.length,d.id+' has no private passage');
 }
 for(const x of [-10.90,10.90])assert.equal(n.free(x,.45,0),false,'former wing passage stays sealed');
});
test('real player and sliding doors can reach each private wing and return',()=>{
 const l=layout('ghju'),n=createHideoutNavigation(l);
 for(const id of ['rest-ghju','rest-lylu','bath-ghju','bath-lylu','gym-access','workshop','weapons','outfits','apartment-tv']){
  const door=createHideoutDoorState(l);const g=new ArenaGame([...l.colliders,...door.colliders],()=>.5,createRefugeTraversal(),'ghju');
  g.inHideout=true;g.grappleEnabled=false;g.invulnerable=Infinity;g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,{x:l.spawn.x,z:l.spawn.z,elevation:0});
  let frames=0;const dest=l.stations.find(s=>s.id===id);
  for(const s of [dest,l.spawn]){
   const path=n.path(g.player,s);
   assert.ok(path?.length,id+' route');
   while(path.length&&frames++<4200){
    const p=path[0],dx=p.x-g.player.x,dz=p.z-g.player.z,d=Math.hypot(dx,dz);
    if(d<.18){path.shift();continue;}
    const yaw=-Math.atan2(dx,-dz);door.update(1/60,g.player,{moving:true});
    g.step(1/60,{x:0,z:-Math.min(1,d/.41),yaw,moveYaw:yaw});
    assert.ok(Math.abs(g.player.x)<10.86&&g.player.z<11.45,id+' left apartment');
   }
   assert.equal(path.length,0,id+' route stuck at '+JSON.stringify([g.player.x,g.player.z,path[0]]));
   assert.ok(Math.hypot(g.player.x-s.x,g.player.z-s.z)<.38,id+' did not reach target');
  }
 }
});
test('both headboards meet the solid wall and both WC face an unobstructed door',()=>{
 const l=layout('ghju'),n=createHideoutNavigation(l);
 for(const hero of ['ghju','lylu']){
  const fixtures=APARTMENT_V3_FIXTURES.filter(f=>f.hero===hero);
  const bed=fixtures.find(f=>f.kind==='bed'),wc=fixtures.find(f=>f.kind==='wc');
  const wcDoor=APARTMENT_V3_SUITE_DOORS.find(d=>d.id===`suite-${hero}-wc`);
  const bedBox=l.colliders.find(c=>c.hero===hero&&c.kind==='Dortoir');
  const wcBox=l.colliders.find(c=>c.hero===hero&&c.kind==='suite-wc');
  const wall=l.colliders.find(c=>c.y===0&&
   (hero==='ghju'?c.id==='mur-nord-suite-ghju':c.id?.startsWith('mur-ouest')&&c.z===-3.45));
  assert.ok(wall&&Math.abs(wall.x-bed.x)+bed.w/2<wall.hx,'headboard must be against a solid north wall');
  assert.equal(bed.turn,0);
  assert.ok(Math.abs((bedBox.z-bedBox.hz)-(wall.z+wall.hz))<.002);
  assert.deepEqual([bedBox.hx,bedBox.hz],[bed.w/2,bed.d/2]);
  const foot={x:bed.x,z:bedBox.z+bedBox.hz+.65,y:0};
  assert.ok(n.free(foot.x,foot.z,0)&&n.path(l.spawn,foot)?.length,'foot of bed must remain accessible');
  assert.equal(wc.turn,1);
  assert.equal(wc.z,wcDoor.z);
  assert.deepEqual([wcBox.hx,wcBox.hz],[wc.d/2,wc.w/2]);
  assert.ok(Math.abs(wcBox.x-wcBox.hx+10.75)<.002,'cistern against inside face');
  for(const x of [-9.30,-9.12,-8.60])assert.ok(n.free(x,wc.z,0),hero+' WC front approach must remain clear at '+x);
  assert.ok(n.path(l.spawn,{x:-9.30,z:wc.z,y:0})?.length);
  assert.ok(!n.free(wc.x,wc.z,0)&&!n.free(bed.x,bed.z,0));
 }
});
