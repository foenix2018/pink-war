import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {catalogue} from '../dist/aegis-vie-catalogue.js';
import {loadAegisVie,createVie,obstacles,placements} from '../dist/aegis-vie.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installOutfitLockers,replaceLooseOutfitCrates} from '../dist/aegis-outfit-lockers.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';

function plan(hero){
 const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],layout);
 replaceLooseOutfitCrates([],layout);
 extendAegisLayout(layout);
 extendRefugeLayout(layout);
 normalizeDistrictPlan(layout);
 installGymFurniture(layout);
 installOutfitLockers(layout);
 extendFitnessLayout(layout);
 installApartmentV3(layout,{hero});
 return layout;
}
const loader={TextureLoader:class{
 async loadAsync(url){
  const b=readFileSync(new URL(url));
  assert.equal(b.toString('ascii',8,12),'WEBP');
  return new T.Texture();
 }
}};
function read(url,{expectedBytes,valid}){
 const data=gunzipSync(readFileSync(url));
 assert.equal(data.length,expectedBytes);
 assert.ok(valid(data));
 return data;
}
test('real compressed GLB mounts every authored model in one batch per room with scoped disposal',async()=>{
 const kit=await loadAegisVie(loader,read);
 const layout=plan('ghju'),before=layout.colliders.length;
 const view=createVie(T,layout,kit,true);
 assert.deepEqual(new Set(placements.flatMap(r=>r.items.map(i=>i[0]))),new Set(Object.keys(catalogue)));
 assert.equal(view.stats().triangles,placements.flatMap(r=>r.items).reduce((n,[id])=>n+catalogue[id],0));
 assert.ok(view.stats().triangles<200000);
 assert.equal(view.stats().colliders,layout.colliders.length-before);
 const materials=new Set();
 for(const group of view.root.children){
  assert.equal(group.children.length,1);
  const mesh=group.children[0];
  materials.add(mesh.material);
  assert.ok(mesh.geometry.boundingSphere.radius>0);
  assert.equal(mesh.castShadow,false);
  assert.equal(mesh.material.map.flipY,false);
  assert.equal(mesh.material.roughnessMap,mesh.material.metalnessMap);
 }
 assert.equal(materials.size,1);
 view.update({x:-6,z:-5,elevation:0});
 assert.ok(view.root.children[0].visible);
 assert.ok(view.stats().visible<view.stats().sectors/2);
 view.update({x:2,z:27,elevation:-9.2});
 assert.equal(view.root.children[0].visible,false);
 view.update(null);assert.equal(view.stats().visible,placements.length);
 let closed=0;
 for(const t of [kit.map,kit.rm])t.addEventListener('dispose',()=>closed++);
 view.dispose();assert.equal(closed,2);
 assert.equal(layout.colliders.length,before);
});
test('failed optional model load leaves no invisible walls or orphan textures',async()=>{
 let closed=0;
 const mock={TextureLoader:class{async loadAsync(){return {dispose(){closed++;}}}}};
 await assert.rejects(loadAegisVie(mock,async()=>{throw Error('offline');}),/offline/);
 assert.equal(closed,2);
 const layout={colliders:[]};assert.equal(createVie(T,layout,null),null);
 assert.deepEqual(layout.colliders,[]);
});
for(const hero of ['ghju','lylu']){
 test(hero+' can still reach all interaction points from the cherry courtyard',()=>{
  const layout=plan(hero);
  const court=layout.stations.find(s=>s.id==='cour');
  assert.ok(layout.stations.length>=36);
  for(const a of obstacles()){
   for(const b of layout.colliders){
    if(b.noCollision||b.walkableSurface||b.height<.1||b.y>a.y+a.height||b.y+b.height<a.y+.08)continue;
    const dx=b.hx+a.hx-Math.abs(a.x-b.x),dz=b.hz+a.hz-Math.abs(a.z-b.z);
    assert.ok(!(dx>.001&&dz>.001),a.kind+' near '+b.kind+' at '+a.x+','+a.z);
   }
   for(const door of layout.doors)if(Math.abs((door.y??0)-a.y)<1){
    const gap=Math.hypot(Math.max(0,Math.abs(door.x-a.x)-a.hx),Math.max(0,Math.abs(door.z-a.z)-a.hz));
    assert.ok(gap>=.65,door.id);
   }
   layout.colliders.push(a);
  }
  const nav=createHideoutNavigation(layout);
  for(const s of layout.stations){
   assert.ok(nav.free(s.x,s.z,s.elevation??0),s.id+' occupied');
   assert.ok(nav.path(court,s)?.length,s.id+' unreachable');
  }
 });
}

test('the game capsule reaches each furnished station from rest with moving door leaves',()=>{
 const world=plan('ghju');
 world.colliders.push(...obstacles());
 const nav=createHideoutNavigation(world);
 const from=world.stations.find(s=>s.id==='cour');
 for(const station of world.stations){
  const doors=createHideoutDoorState(world);
  const game=new ArenaGame([...world.colliders,...doors.colliders],()=>.5,createRefugeTraversal());
  game.nextWave=Infinity;game.toSpawn=0;game.inHideout=true;
  const p=game.player;
  Object.assign(p,{x:from.x,z:from.z,elevation:from.elevation});
  for(const node of nav.path(p,station)){
   for(let frame=0;frame<1900;frame++){
    const dx=node.x-p.x,dz=node.z-p.z,d=Math.hypot(dx,dz);
    if(d<.18)break;
    const yaw=-Math.atan2(dx,-dz);
    for(const door of doors.states){
     if(door.manual&&Math.abs(p.elevation-door.y)<.8&&Math.hypot(p.x-door.x,p.z-door.z)<2.4)doors.open(door.id);
    }
    doors.update(1/60,p,{moving:true});
    game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw});
   }
   assert.ok(Math.hypot(node.x-p.x,node.z-p.z)<.18,station.id+' blocked at '+p.x+','+p.z);
  }
  assert.ok(Math.abs((station.elevation??0)-p.elevation)<.25,station.id+' wrong deck');
 }
});
