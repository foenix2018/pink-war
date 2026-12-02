import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {applyHideoutPreparation,prepareHideoutDeparture,readHideoutProfile,persistMissionWeapons} from '../dist/hideout-state.js';
import {configureNanoForge,discoverNanoBlueprint,readNanoProfile} from '../dist/nano-forge.js';
import {weaponOptic} from '../dist/weapons.js';
import {createAICompanion} from '../dist/ai-companions.js';

function storage(){
 const data=new Map();
 return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
}
function sim(level,store,hero='lylu'){
 const game=new ArenaGame([],()=>.5,null,hero);
 game.configureWeaponAccess({mode:'campaign',level});
 game.nano=null;
 configureNanoForge(game,{storage:store});
 return game;
}

test('the refuge loadout is limited to three valid slots and survives checkpoint initialization',()=>{
 const store=storage(),hub=sim(10,store);
 hub.inHideout=true;hub.ownedWeapons.add(1);hub.ownedWeapons.add(2);
 hub.hideoutLoadout=[9,2,2,1,8,10];hub.weaponIndex=2;
 assert.equal(prepareHideoutDeparture(hub,{level:3,storage:store,now:1}),true);
 const mission=sim(3,store);assert.equal(applyHideoutPreparation(mission,{storage:store}),true);
 assert.deepEqual(mission.carriedWeapons,[2,1,8]);
 assert.equal(mission.selectWeapon(10),false);
 assert.equal(mission.cycleWeapon(),true);assert.equal(mission.weaponIndex,1);
 persistMissionWeapons(mission,store);
 const restored=sim(3,store);restored.player.hp=26;
 assert.equal(applyHideoutPreparation(restored,{storage:store}),true);
 assert.deepEqual(restored.player.carriedWeapons,[2,1,8]);assert.equal(restored.weaponIndex,1);
 assert.equal(restored.player.hp,26);
 assert.deepEqual(readHideoutProfile('ghju',store).missionWeapons,[]);
});

test('picking up a fourth weapon replaces the held slot and keeps the previous weapon in the arsenal',()=>{
 const game=sim(6,storage());
 for(const i of [1,2,3])game.ownedWeapons.add(i);
 game.weaponIndex=1;game.setCarriedWeapons([0,1,2]);
 game.weaponOffers.push({index:3,x:game.player.x,z:game.player.z,elevation:game.player.elevation});
 assert.equal(game.collectWeapon(),true);
 assert.deepEqual(game.carriedWeapons,[0,3,2]);assert.equal(game.weaponIndex,3);
 assert.equal(game.ownedWeapons.has(1),true);assert.equal(game.canEquipWeapon(1),false);
});

test('shared accessory designs are fitted per weapon and affect optical zoom and real reload capacity',()=>{
 const store=storage(),hub=sim(3,store);hub.inHideout=true;hub.ownedWeapons.add(1);hub.ownedWeapons.add(2);
 assert.equal(hub.setNanoWeaponPart(8,'optic','survey'),false);
 discoverNanoBlueprint(hub,'matrice');discoverNanoBlueprint(hub,'stabilisateur');
 for(const i of [1,2])assert.equal(hub.setNanoWeaponPart(i,'optic','survey'),true);
 assert.equal(hub.setNanoWeaponPart(8,'magazine','extended'),true);
 assert.equal(hub.setNanoWeaponPart(5,'magazine','extended'),false);
 assert.equal(readNanoProfile('lylu',store).weaponParts[2].optic,'survey');
 const game=sim(3,store);game.selectWeapon(8);
 assert.equal(game.weapon.capacity,Math.ceil(WEAPONS[8].capacity*1.25));
 game.ammo[8]=1;assert.equal(game.reload(),true);
 game.nextWave=Infinity;game.toSpawn=0;
 for(let i=0;i<60;i++)game.step(.04,{});
 assert.equal(game.ammo[8],game.weapon.capacity);
 hub.selectWeapon(2);assert.equal(weaponOptic(hub.weapon).magnification,3);
 hub.ammo[8]=game.ammo[8];assert.equal(hub.setNanoWeaponPart(8,'magazine','standard'),true);
 assert.equal(hub.ammo[8],WEAPONS[8].capacity);
});

test('each companion projects nanites only during a live reload and releases the effect on disposal',()=>{
 for(const hero of ['ghju','lylu']){
  const game=sim(3,storage(),hero),scene=new T.Scene(),camera=new T.PerspectiveCamera();
  const companion=createAICompanion(T,scene,hero);
  const reloadGun={userData:{reloadPort:point=>!!point.set(.24,1.3,-.67)}};
  assert.equal(companion.name,hero==='lylu'?'Cara':'Gaby');
  game.ammo[game.weaponIndex]=1;assert.equal(game.reload(),true);
  companion.update(.016,{game,camera,active:false,reloadGun});
  assert.equal(companion.snapshot().reloadBeam,true);
  companion.update(0,{game,camera,active:true,reloadGun});
  assert.equal(companion.snapshot().reloadBeam,false);
  game.reloadRemaining=0;
  companion.update(.016,{game,camera,active:false,reloadGun});
  assert.equal(companion.snapshot().visible,false);
  companion.dispose();assert.equal(scene.children.length,0);
 }
});
