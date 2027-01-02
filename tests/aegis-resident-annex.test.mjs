import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,refugeStationAction,REFUGE_ROOMS} from '../dist/aegis-refuge-layout.js';
import {refugeRoom,refugeSurface} from '../dist/aegis-refuge-acoustics.js';
import {doorPanelFrame,doorPanelTarget} from '../dist/aegis-door-controls.js';
import {DORM_ANNEX_DECKS,DORM_ANNEX_ROOMS,DORM_ANNEX_DOORS,DORM_ANNEX_STATIONS,DORM_ANNEX_BUNKS,DORM_ANNEX_WALLS,DORM_ANNEX_FIXTURES} from '../dist/aegis-resident-annex-layout.js';
import {REFUGE_SLEEP_SLOTS,planRefugeResidents} from '../dist/aegis-resident-clock.js';
import {RESIDENT_BUNKS,RESIDENT_REST,RESIDENT_DOORS} from '../dist/aegis-lylu-dorm-layout.js';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
import {lireZone} from '../dist/m18-rendu.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
const Y=-4.6;
function setup(){
 const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],layout);extendAegisLayout(layout);extendRefugeLayout(layout);normalizeDistrictPlan(layout);
 const navigation=createHideoutNavigation(layout),traversal=createRefugeTraversal(layout),doorState=createHideoutDoorState(layout);
 return {layout,navigation,traversal,doorState};
}
const pos=(x,z)=>({x,z,elevation:Y,y:Y});
test('Annexe sous appartement : deux ailes et liaison réellement navigables, sol continu, anciens lits et réfectoire conservés',()=>{
 const {layout,navigation:nav,traversal:t}=setup();
 assert.equal(RESIDENT_BUNKS.length,4);assert.equal(DORM_ANNEX_BUNKS.length,12);
 assert.equal(REFUGE_SLEEP_SLOTS.length,32);assert.equal(new Set(REFUGE_SLEEP_SLOTS.map(s=>s.slot)).size,32);
 for(const p of [pos(13,11.5),pos(8.4,3.8),pos(21,3.8),pos(-1,7.55)]){
  assert.ok(nav.free(p.x,p.z,Y),JSON.stringify(p));assert.equal(t.height(p.x,p.z,0,-4),Y);assert.equal(t.height(p.x,p.z,0,.2),0);
 }
 assert.equal(refugeRoom(pos(18,23)),'canteen');assert.equal(refugeRoom(pos(8.4,3.8)),'resident-annex-west');assert.equal(refugeRoom(pos(21,3.8)),'resident-annex-east');
 assert.ok(['resin','carpet'].includes(refugeSurface(pos(8.4,3.8),{apartmentV3:true})));
 assert.ok(nav.path(RESIDENT_REST,DORM_ANNEX_STATIONS[0])?.length);
 for(const s of DORM_ANNEX_STATIONS){assert.equal(refugeStationAction(s.id),'rest');assert.ok(nav.inRoom(s,s.room));assert.ok(nav.free(s.x,s.z,Y));}
 for(const s of REFUGE_SLEEP_SLOTS.filter(s=>s.slot.startsWith('annexe-lit-'))){
  const stand=s.stand;assert.ok(stand&&nav.free(stand.x,stand.z,Y),s.slot+' inaccessible');const path=nav.path(pos(13,14.55),stand);assert.ok(path?.length,s.slot+' no path');assert.ok(Math.hypot(path.at(-1).x-stand.x,path.at(-1).z-stand.z)<.30);
 }
});
test('Portes d’extension : colliders rétractables, commandes deux faces, inactives à l’étage supérieur',()=>{
 const {doorState}=setup();
 for(const d of DORM_ANNEX_DOORS){
  const state=doorState.states.find(s=>s.id===d.id);assert.ok(state&&state.leaves.every(b=>!b.noCollision));
  for(let i=0;i<60;i++)doorState.update(1/60,{x:d.x,z:d.z,elevation:0},{moving:true});assert.equal(state.open,0);
  for(const face of [-1,1]){
   const f=doorPanelFrame(d,face),p={x:f.x+.6*f.rx,z:f.z+.6*f.rz,elevation:Y};
   const yaw=d.axis==='x'?face*Math.PI/2:(face===1?0:Math.PI);
   assert.equal(doorPanelTarget([state],p,yaw)?.door,d.id);
  }
  doorState.open(d.id);for(let i=0;i<45;i++)doorState.update(1/60,{x:d.x,z:d.z,elevation:Y},{moving:true});
  assert.equal(state.open,1);assert.ok(state.leaves.every(b=>b.noCollision));
  for(let i=0;i<420;i++)doorState.update(1/60,{x:0,z:30,elevation:Y},{moving:false});assert.equal(state.open,0);assert.ok(state.leaves.every(b=>!b.noCollision));
 }
});
test('Deux héros franchissent réellement les nouvelles portes par les mêmes contrôles et collisions (aucun saut)',()=>{
 for(const hero of ['ghju','lylu']){
  const {layout,traversal,doorState}=setup(),game=new ArenaGame([...layout.colliders,...doorState.colliders],()=>.5,traversal,hero);
  Object.assign(game.player,pos(13,14.55));game.nextWave=Infinity;game.invulnerable=Infinity;game.inHideout=true;game.toSpawn=0;
  let p=game.player;
  for(const goal of [pos(13,11.1),pos(8.4,9),pos(8.4,3.8),pos(8.4,9),pos(5.2,7.55),pos(-2.1,7.55),pos(-5.3,7.55),pos(-2.1,7.55)]){
   let ok=false;
   for(let f=0;f<1250;f++){
    const dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz);if(dist<.22){ok=true;break;}
    const yaw=-Math.atan2(dx,-dz),old=p.elevation;doorState.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,dist/.4),yaw,moveYaw:yaw});
    assert.ok(Math.abs(old-p.elevation)<.36,'stair/edge fall');assert.ok(Math.abs(p.elevation-Y)<.24);
   }
   assert.ok(ok,JSON.stringify({hero,goal,got:{x:p.x,z:p.z,elevation:p.elevation}}));
  }
 }
});
test('Residents can transfer between meal and new beds using existing navigation, with no duplicate berth',()=>{
 const {navigation:nav,doorState}=setup(),trav=createResidentTravel();trav.setNavigation(nav,{doors:()=>doorState.states,openDoor:doorState.open});
 const people=Array.from({length:8},(_,i)=>({id:'person-'+i,x:13.9,z:17.2,y:Y,role:'chat'}));
 const night=planRefugeResidents(people,'quotidien','nuit');assert.ok([...night.values()].filter(p=>p.role==='sleep'&&p.slot.startsWith('annexe-lit')).length>=3);
 trav.assign(new Map(people.map(p=>[p.id,{...p,slot:p.id}])),0,{snap:true});trav.assign(night,0);
 for(let i=0;i<2000;i++){
  const t=i*.1;doorState.update(.1,{x:0,z:30,elevation:Y});trav.advance(t,{x:0,z:30,elevation:Y});if(trav.stats().walking===0&&trav.stats().waiting===0&&trav.stats().blocked===0&&i>10)break;
 }
 assert.equal(trav.stats().blocked,0);for(const q of night.values())assert.equal(trav.pose(q.id).slot,q.slot);
});
test('ACCES ANNEXE COMPACT : les collisions du décor natif complet laissent passer les deux héros sur les deux seuils, dans les deux sens',()=>{
 const pieces=['centre','ouest','est','command','clinique','biblio','dortoir','refectoire','repos','rue','coursives','terrasse','cour','grotte','couloir','armes','quai','services'];
 const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],layout);extendAegisLayout(layout);extendRefugeLayout(layout);normalizeDistrictPlan(layout);installGymFurniture(layout);installOutfitLockers(layout);extendFitnessLayout(layout);installApartmentV3(layout,{hero:'ghju'});
 const baked=planqueSolides(pieces);
 layout.colliders=layout.colliders.filter(c=>!planqueVide(pieces,c)).concat(baked);
 assert.ok(baked.some(b=>b.piece==='cour'&&Math.abs(b.x-11.06)<.001&&Math.abs(b.hx-.11)<.001),'le reste du profil extérieur doit subsister');
 for(const d of DORM_ANNEX_DOORS)for(const hero of ['ghju','lylu']){
  const doors=createHideoutDoorState(layout),game=new ArenaGame([...layout.colliders,...doors.colliders],()=>.5,createRefugeTraversal(layout),hero);
  const a=pos(d.x+(d.axis==='x'?-.65:0),d.z+(d.axis==='z'?-.65:0)),b=pos(d.x+(d.axis==='x'?.65:0),d.z+(d.axis==='z'?.65:0));
  game.inHideout=true;game.nextWave=Infinity;game.invulnerable=Infinity;game.toSpawn=0;
  Object.assign(game.player,a,{grounded:true,verticalSpeed:0});
  doors.open(d.id);for(let n=0;n<45;n++)doors.update(1/60,game.player,{moving:true});
  for(const goal of [b,a]){
   for(let f=0;f<360&&Math.hypot(goal.x-game.player.x,goal.z-game.player.z)>.10;f++){
    const p=game.player,dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz),yaw=-Math.atan2(dx,-dz);
    doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,dist/.34),yaw,moveYaw:yaw,jump:false,jumpPressed:false});
    assert.ok(Math.abs(p.elevation-Y)<.06,d.id+' hauteur modifiée');
   }
   assert.ok(Math.hypot(goal.x-game.player.x,goal.z-game.player.z)<.12,d.id+' '+hero+' bloqué par une collision compacte');
  }
 }
});

function raw(name){const b=gunzipSync(readFileSync(new URL('../dist/assets/planque/'+name+'.bin.gz',import.meta.url)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
function actualMesh(h){
 const root=new T.Group();
 for(const g of h.groups){
  const a=g.arrays.position,p=new Float32Array(g.nv*3);
  for(let i=0;i<g.nv;i++)for(let k=0;k<3;k++)p[i*3+k]=h.pw.lo[k]+a[i*4+k]*h.pw.pas[k];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setIndex(new T.BufferAttribute(Uint32Array.from(g.morceaux.flatMap(a=>Array.from(a))),1));
  root.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})));
 }
 root.updateMatrixWorld(true);return root;
}
for(const [zone,name,axis,along,plane,width]of [['dortoir','dortoir','x',7.55,-3.45,2.50],['cour','cour-rd','z',13,13,2.60]])test('Blender compact '+zone+' : baie libérée sur les vrais triangles, pas de trous hors chantier',()=>{
 const b=raw(name),base=lireZone(b),patched=lireZone(b,{residentAnnex:zone});
 const before=actualMesh(base),after=actualMesh(patched);let blockedBefore=0,blockedAfter=0,checks=0;
 // Start within the wall vicinity and end just before the opposite room. 
 for(let u=along-width/2+.11;u<along+width/2-.08;u+=.16)for(let y=Y+.15;y<Y+2.55;y+=.18){
  const v=axis==='x'?new T.Vector3(plane-.8,y,u):new T.Vector3(u,y,plane+1.00);
  const direction=axis==='x'?new T.Vector3(1,0,0):new T.Vector3(0,0,-1);
  const r=new T.Raycaster(v,direction,0,1.3);
  if(r.intersectObject(before,true).length)blockedBefore++;
  if(r.intersectObject(after,true).length)blockedAfter++;
  checks++;
 }
 console.log(zone,{blockedBefore,blockedAfter,checks});
 assert.ok(blockedBefore>checks*.85);assert.equal(blockedAfter,0);
 // Adjacent historic wall on either side remains present at walking height.
 for(const side of [-1,1]){
  const u=along+side*(width/2+.45),y=Y+1.25;
  const v=axis==='x'?new T.Vector3(plane-.7,y,u):new T.Vector3(u,y,plane+.8);
  const d=axis==='x'?new T.Vector3(1,0,0):new T.Vector3(0,0,-1);
  assert.ok(new T.Raycaster(v,d,0,1.3).intersectObject(after,true).length);
 }
});
