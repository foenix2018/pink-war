import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {createVesperWorld} from '../dist/m00-vesper-world.js';
import {createPrologueArchive} from '../dist/m00-archive-interiors.js';
import {vesperVehiclePose} from '../dist/m00-vesper-transit.js';
import {vesperFrame} from '../dist/m00-vesper-plan.js';
import {createState,STAGES,KEY,stageCopy,stageTarget,readyToAct,advance,readCheckpoint,saveCheckpoint,restartCheckpoint} from '../dist/m00-playable-state.js';
import {createWalkCollision,CITY_BOUNDS,CASERNE_BOUNDS,routeTo,movePlayer,lineFree} from '../dist/m00-walk-collision.js';

// The actual Three geometry constructors and scene graph are used in Node.
// Only image/canvas IO is inert: these tests do not claim a GPU screenshot.
const gradient={addColorStop(){}};
const context=new Proxy({}, {get(target,key){if(key==='createRadialGradient'||key==='createLinearGradient')return ()=>gradient;if(key==='getImageData')return ()=>({data:new Uint8ClampedArray(128*128*4)});if(key==='measureText')return ()=>({width:100});return ()=>{};},set(o,k,v){o[k]=v;return true;}});
const fake=()=>({width:128,height:128,style:{},addEventListener(){},removeEventListener(){},getContext(){return context;}});
function fixtures(fn){
 const old=globalThis.document;globalThis.document={createElement:fake,createElementNS:fake};
 const city=createVesperWorld(T,{compact:true,playable:true}),room=createPrologueArchive(T,'caserne',{compact:true,playable:true});
 const view={x:.6,z:14,yaw:0,pitch:0,eye:1.35};
 const before=city.update(1,0,16/9,{view}),c=createWalkCollision(T,before.scene,CITY_BOUNDS);
 const archive=createWalkCollision(T,room.scene,CASERNE_BOUNDS);
 const night=city.update(3,0,16/9,{view,night:true}),evac=createWalkCollision(T,night.scene,CITY_BOUNDS);
 try{return fn({city,room,before,night,c,archive,evac,view});}finally{city.dispose();room.dispose();globalThis.document=old;}
}
test('seven mission states use original chronology, distinct equipment, independent checkpoints',()=>{
 assert.equal(STAGES.length,7);
 assert.equal(stageCopy(1,'ghju').action,'Prendre la radio');
 assert.equal(stageCopy(1,'lylu').action,'Prendre les lampes');
 assert.notDeepEqual(stageTarget(1,'ghju'),stageTarget(1,'lylu'));
 const db=new Map([['pink-war-character','ghju'],['campaign-checkpoint-1','untouched']]);
 const store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 const state=createState('lylu');assert.equal(advance(state),false);
 Object.assign(state.player,stageTarget(0,'lylu'));assert.ok(advance(state));assert.equal(state.stage,1);
 saveCheckpoint(store,state);assert.equal(readCheckpoint(store,'lylu'),1);assert.equal(readCheckpoint(store,'ghju'),0);assert.equal(db.get('campaign-checkpoint-1'),'untouched');
 assert.equal(db.get('pink-war-character'),'ghju');assert.ok(db.has(KEY('lylu')));
 state.player.x=99;restartCheckpoint(state);assert.equal(state.player.x,STAGES[1].spawn.x);assert.equal(state.stage,1);
});
test('both heroes walk the complete slice on actual original Three city/AEGIS meshes and reach all seven interactions',()=>fixtures(({c,archive,evac})=>{
 for(const co of [c,archive,evac])assert.ok(co.stats().polygons>1000);
 assert.equal(c.stats().vehicles,6);
 for(const hero of ['ghju','lylu']){
  const state=createState(hero);
  for(let i=0;i<STAGES.length;i++){
   assert.equal(state.stage,i);const p=state.player,t=stageTarget(i,hero),world=i===0?c:i<4?archive:evac;
   assert.ok(world.free(p.x,p.z,.27,false),'checkpoint obstructed '+hero+' '+i);
   const route=routeTo(world,p,t);assert.ok(route?.length,'no route '+hero+' '+i);
   for(const node of route){
    const dx=node.x-p.x,dz=node.z-p.z;
    assert.ok(lineFree(world,p,node),'guide through solid '+hero+' '+i);
    for(let n=0,N=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));n<N;n++){
     movePlayer(world,p,dx/N,dz/N);
     assert.ok(world.free(p.x,p.z,.27,false),'walk crossed collision '+hero+' '+i);
    }
    assert.ok(Math.hypot(p.x-node.x,p.z-node.z)<.06);
   }
   assert.ok(readyToAct(i,hero,p),'objective not reachable '+hero+' '+i);
   assert.ok(advance(state));
  }
  assert.equal(state.finished,true);assert.equal(advance(state),false);
 }
}));
test('actual room desk, wall and lockers remain solid; street facade and evacuation shelter backing remain solid',()=>fixtures(({c,archive,evac})=>{
 assert.equal(archive.free(-3.23,-2.36,.27,false),false,'radio desk collision');
 assert.equal(archive.free(2.56,-5.52,.27,false),false,'VEILLE locker collision');
 const street={x:8.8,z:-8};movePlayer(c,street,7,0);assert.ok(street.x<11.9,'tower façade stops an actual walk');
 assert.equal(evac.free(13.47,-56.42,.27,false),false,'evac shelter backing');
 const p={x:-3.23,z:.6};assert.ok(archive.free(p.x,p.z,.27,false));movePlayer(archive,p,0,-6);
 assert.ok(p.z>-2.25,'walk stopped by chair/desk');assert.ok(archive.free(p.x,p.z,.27,false));
}));
test('free camera is accepted in playable city; city before 06 h 42 does not show later ORDRE announcement; no hidden ward cast',()=>fixtures(({city,view})=>{
 const u={...view,x:1.4,z:-10.3,eye:1.39,yaw:.7,pitch:-.2};
 const r=city.update(3,5,16/9,{view:u,night:true});
 assert.deepEqual(r.camera.position.toArray(),[u.x,u.eye,u.z]);assert.equal(r.camera.rotation.order,'YXZ');
 assert.equal(r.camera.rotation.y,u.yaw);assert.equal(r.frame.message,false);assert.equal(city.stats().ward,0);
 assert.ok(r.frame.daylight<.12);assert.ok(r.scene.getObjectByName('Vesper / archive du complexe médical')?.visible===false);
}));
test('traffic motion is continuous in the playable branch, original cinematic timing retained; stopped vehicles have a collision',()=>fixtures(({city,evac,view})=>{
 const f=vesperFrame(1,0),a=vesperVehiclePose(0,f,8,false,{playable:true}),b=vesperVehiclePose(0,f,9,false,{playable:true});
 assert.ok(Math.abs(a.z-b.z)>4);assert.deepEqual(vesperVehiclePose(0,f,8),vesperVehiclePose(0,f,9));
 const halted=city.update(3,0,16/9,{view,night:true});
 const o=halted.scene.getObjectByName('Vesper / véhicule civil autonome');
 const p={x:o.position.x,z:o.position.z};
 evac.updateDynamic(p);assert.ok(evac.stats().dynamic>0);assert.equal(evac.free(p.x,p.z,.27,true),false);
}));
test('playable radio room adds only existing photographic textures; archival geometry and camera remain unchanged',()=>{
 const old=globalThis.document;globalThis.document={createElement:fake,createElementNS:fake};
 const original=createPrologueArchive(T,'caserne',{compact:true}),game=createPrologueArchive(T,'caserne',{compact:true,playable:true});
 try{
  assert.deepEqual(original.stats(),game.stats());
  const textures=[];game.scene.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});
  const baseMaps=[];original.scene.traverse(o=>{if(o.isMesh&&o.material?.map)baseMaps.push(o.material.map);});
  assert.ok(textures.length>baseMaps.length,'PBR maps used by actual room');
  assert.deepEqual(original.camera.position.toArray(),game.camera.position.toArray());
 }finally{original.dispose();game.dispose();globalThis.document=old;}
});
test('civilian gameplay uses official input, live HUD and pause; does not launch existing weapons or overwrite campaign route',()=>{
 const main=readFileSync(new URL('../dist/m00-playable.js',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/prequel-jouable.html',import.meta.url),'utf8'),css=readFileSync(new URL('../dist/m00-playable.css',import.meta.url),'utf8');
 assert.match(css,/body\.en-jeu\.pw-immersion-hud #m02-touch-controls \.m02-actions/);assert.match(css,/\.pw-hud-engine-fire/);
 assert.match(main,/mountCombatHud\(/);assert.match(main,/createPinkWarsTouch\(/);assert.match(main,/createPauseMenu\(/);assert.match(main,/calme:'préquel civil, sans armure ni arme'/);assert.match(main,/hud\.setCompanionAvailable\(false\)/);assert.match(main,/hud\.setContext\(/);
 assert.match(main,/TOUCH_LOOK_HOLD/);assert.match(main,/valleeURL\(/);assert.doesNotMatch(main,/new ArenaGame|installPinkWarsSoldier|createCampaignPlayerCompanion|\.fireWeapon\(/);
 assert.match(html,/data-hero="ghju"/);assert.match(html,/data-hero="lylu"/);assert.match(html,/href="\.\/prologue\.html"/);
});