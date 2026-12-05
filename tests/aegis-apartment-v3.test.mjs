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
test('each suite threshold remains clear when its neighboring doors are also open',()=>{
 const l=layout('ghju');
 for(const hero of ['ghju','lylu']){
  const doors=APARTMENT_V3_SUITE_DOORS.filter(d=>d.id.startsWith('suite-'+hero+'-'));
  const state=createHideoutDoorState(l);
  doors.forEach(d=>state.open(d.id));
  for(let i=0;i<30;i++) state.update(1/60,{x:-7.05,z:doors[1].z,elevation:0});
  const n=createHideoutNavigation({...l,colliders:[...l.colliders,...state.colliders]});
  for(const d of doors){
   const z=d.z;
   assert.ok(n.clear({x:d.x+.68,z,y:0},{x:d.x-.68,z,y:0}),d.id+' blocked by a neighboring leaf');
  }
 }
});
test('the six wet-room and dressing doors clear above the player without opening into a neighboring room',()=>{
 const l=layout('ghju'),state=createHideoutDoorState(l);
 for(const d of APARTMENT_V3_SUITE_DOORS)state.open(d.id);
 const dressing=APARTMENT_V3_SUITE_DOORS.at(-1),moving={x:dressing.x+.68,z:dressing.z,elevation:0};
 for(let i=0;i<10;i++)state.update(1/60,moving);
 for(const d of state.states.filter(d=>d.retract==='up'))for(const b of d.leaves){
  assert.ok(b.y>0&&b.height>0&&b.height<2.6);
  assert.ok(Math.abs(b.y+b.height-2.6)<1e-8,'never extends above the visible jamb');
  assert.ok(Math.abs(b.z-d.z)+b.hz<=d.width/2+1e-8,'never overlaps neighbor');
 }
 for(let i=0;i<25;i++)state.update(1/60,moving);
 const g=new ArenaGame([...l.colliders,...state.colliders],()=>.5,createRefugeTraversal(),'ghju');
 g.inHideout=true;g.invulnerable=Infinity;g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,moving);
 for(let i=0;i<75;i++){
  state.update(1/60,g.player,{moving:true});
  g.step(1/60,{x:0,z:-.65,yaw:Math.PI/2,moveYaw:Math.PI/2});
 }
 assert.ok(g.player.x<dressing.x-.4,'dressing doorway is physically traversable: '+JSON.stringify([g.player.x,g.player.z]));
});
test('the public walkway reaches the apartment door, not a bypass through the wings or frontage',()=>{
 const l=layout('ghju'),n=createHideoutNavigation(l);
 for(const x of [-10.90,10.90]){
  const sign=Math.sign(x);
  for(const z of [-8,-2,-.55,.45,1.40,6,9.5])
   assert.ok(!n.clear({x:x+sign*1.25,z,y:0},{x:x-sign*1.25,z,y:0}),`side bypass at ${x},${z}`);
 }
 for(const x of [-10.6,-8,-5.7,-3.3,-2.4,2.4,3.3,5.7,8,10.6])
  assert.ok(!n.clear({x,z:13,y:0},{x,z:10.7,y:0}),`front bypass at ${x}`);
 const goal={x:0,z:13.6,y:0};
 assert.ok(n.path(l.spawn,goal)?.length);
 const g=new ArenaGame(l.colliders,()=>.5,createRefugeTraversal(),'ghju');
 g.inHideout=true;g.invulnerable=Infinity;g.nextWave=Infinity;g.toSpawn=0;
 for(const x of [-8,-3.4,3.4,8]){
  Object.assign(g.player,{x,z:13.4,elevation:0,grounded:true});
  for(let i=0;i<75;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0,sprint:true});
  assert.ok(g.player.z>11.9,`solid facade physically stops sprint at ${x}`);
 }
});

test('the exported Blender panels have been removed from the actual V3 apertures',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {gunzipSync}=await import('node:zlib');
 const {parsePWM}=await import('../dist/blender-models.js');
 const {redistributeApartmentMesh}=await import('../dist/aegis-apartment-v3.js');
 const raw=gunzipSync(fs.readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const {primitives}=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
 const meshes=primitives.map(p=>new T.Mesh(p.geometry,mat));
 const collisions=()=>{
  const results=[];
  for(const d of [...APARTMENT_V3_DOORS,...APARTMENT_V3_SUITE_DOORS])for(const offset of [-.54,0,.54])for(const y of [.35,.72,1.3,1.88,2.38]){
   const ray=new T.Raycaster(new T.Vector3(d.x-.34,y,d.z+offset),new T.Vector3(1,0,0),0,.68);
   for(const hit of ray.intersectObjects(meshes,false))results.push({door:d.id,y,offset,material:primitives[meshes.indexOf(hit.object)].material});
  }
  return results;
 };
 assert.ok(collisions().some(x=>x.door==='suite-ghju'&&x.material==='Acier patiné'),'original issue reproduced on real Blender asset');
 redistributeApartmentMesh(T,primitives);
 assert.deepEqual(collisions(),[],'no legacy surfaces remain across the 12 sliding thresholds');
 meshes.forEach(m=>m.geometry.dispose());mat.dispose();
});

test('one sofa faces the TV, with a walkable gap, usable remote and no invisible former sofa',async()=>{
 const {APARTMENT_SALON:{tv,sofa,table}}=await import('../dist/aegis-apartment-v3.js');
 const l=layout('ghju'),n=createHideoutNavigation(l),station=l.stations.find(s=>s.id==='apartment-tv');
 assert.ok(Math.abs(sofa.z-tv.z)<.06);
 assert.ok(table.x-table.w/2-(sofa.x+sofa.w/2)>.8,'walkable gap ahead of the sofa');
 assert.ok(tv.x-.325-(table.x+table.w/2)>1.85,'media shelf is not touching seating or table');
 assert.equal(l.colliders.filter(c=>c.id==='apartment-sofa').length,1);
 assert.ok(!l.colliders.some(c=>c.kind==='Salon central'));
 assert.ok(n.free(1.75,sofa.z,0),'old sofa no longer blocks the right side');
 assert.ok(n.path(l.spawn,station)?.length,'TV remains interactable');
 assert.ok(n.clear({x:-.92,z:.22,y:0},{x:-.92,z:-3.10,y:0}),'player has clear passage between sofa and table');
});

test('V3 mobility pad, weight rack and single monitor use reachable positions in the real gym',async()=>{
 const {APARTMENT_GYM,APARTMENT_V3_WALLS,apartmentPoint,apartmentRoomLocal}=await import('../dist/aegis-apartment-v3.js');
 const l=layout('ghju'),n=createHideoutNavigation(l),s=l.fitnessEquipment.find(a=>a.id==='mat'),d=l.fitnessEquipment.find(a=>a.id==='dumbbells');
 assert.deepEqual([s.x,s.z],[APARTMENT_GYM.mat.x,APARTMENT_GYM.mat.z]);
 assert.ok(Math.hypot(s.x-d.x,s.z-d.z)>2,'the two exercise prompts no longer compete');
 for(const e of l.fitnessEquipment) assert.ok(n.free(e.x,e.z,0)&&n.path(l.spawn,{...e,y:0})?.length,e.id);
 for(const q of [APARTMENT_GYM.mat,APARTMENT_GYM.monitor]){
  const placed=apartmentPoint('gym',apartmentRoomLocal('gym',q));
  assert.ok(Math.hypot(placed.x-q.x,placed.z-q.z)<1e-8);
 }
 const w=APARTMENT_V3_WALLS.find(w=>w.id.startsWith('mur-ouest')&&w.z===4.45);
 assert.ok(w&&Math.abs(APARTMENT_GYM.monitor.z-w.z-w.d/2)<.03,'screen attached to the solid north partition');
 assert.ok(n.clear({x:-8.48,z:7.78,y:0},{x:-8.48,z:5.72,y:0}),'mat leaves the central connection clear');
});

test('the robotics console has a clear interior approach and cannot be opened through the bench or below it',async()=>{
 const {ROBOT_WORKSHOP_LOCATION,ROBOT_WORKSHOP_FACE}=await import('../dist/robot-workshop-placement.js');
 const {nearestStation,stationCanInteract,arrivalSpot}=await import('../dist/planque-vr-stations.js');
 const {apartmentPoint}=await import('../dist/aegis-apartment-v3.js');
 for(const hero of ['ghju','lylu']){
  const l=layout(hero),nav=createHideoutNavigation(l),s=l.stations.find(s=>s.id==='robots');
  const bench=l.colliders.find(c=>c.kind==='Atelier nanométrique'&&c.hx>2&&c.height<.16),pos=apartmentPoint('atelier',ROBOT_WORKSHOP_LOCATION);
  assert.ok(bench);assert.ok(Math.abs(bench.y+bench.height-pos.y)<1e-8);
  assert.ok(nav.free(s.x,s.z,s.y));assert.ok(s.z>bench.z+bench.hz+.55);
  assert.ok(s.face.z<bench.z+bench.hz&&s.face.z>bench.z);
  assert.ok(Math.abs(s.face.z-(pos.z+ROBOT_WORKSHOP_FACE.dz))<1e-8);
  const route=nav.path(l.spawn,s),operator=arrivalSpot(route,s);
  assert.ok(route.length);
  assert.equal(nearestStation(l.stations,operator,nav.inRoom)?.id,s.id);
  for(const p of [{x:s.x,z:s.face.z-.2,elevation:0},{...s,elevation:-4.6},{...s,elevation:.42},{...s,z:s.z+.8}]){
   assert.equal(stationCanInteract(s,p,nav.inRoom),false,'out of operating position');
  }
  assert.ok(l.stations.find(v=>v.id==='workshop').x<s.x-2,'the nano fabrication station remains separate');
 }
});
