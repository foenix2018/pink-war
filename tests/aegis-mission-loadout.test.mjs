import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {applyHideoutPreparation,prepareHideoutDeparture,readHideoutProfile,persistMissionWeapons} from '../dist/hideout-state.js';
import {configureNanoForge,discoverNanoBlueprint,readNanoProfile} from '../dist/nano-forge.js';
import {createBackRack} from '../dist/hero-gear.js';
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

test('the refuge loadout starts with the hero’s pistol and keeps one valid dorsal weapon across checkpoints',()=>{
 const store=storage(),hub=sim(10,store);
 hub.inHideout=true;hub.ownedWeapons.add(1);hub.ownedWeapons.add(2);
 hub.hideoutLoadout=[9,2,2,1,8,10];hub.weaponIndex=2;
 assert.equal(prepareHideoutDeparture(hub,{level:3,storage:store,now:1}),true);
 const mission=sim(3,store);assert.equal(applyHideoutPreparation(mission,{storage:store}),true);
 assert.deepEqual(mission.carriedWeapons,[0,2,5]);assert.equal(mission.weaponIndex,0);
 assert.equal(mission.selectWeapon(10),false);
 assert.equal(mission.cycleWeapon(),true);assert.equal(mission.weaponIndex,2);
 persistMissionWeapons(mission,store);
 const restored=sim(3,store);restored.player.hp=26;
 assert.equal(applyHideoutPreparation(restored,{storage:store}),true);
 assert.deepEqual(restored.player.carriedWeapons,[0,2,5]);assert.equal(restored.weaponIndex,2);
 assert.equal(restored.player.hp,26);
 assert.deepEqual(readHideoutProfile('ghju',store).missionWeapons,[]);
});

test('a field pickup replaces only the dorsal weapon and keeps both GHJU pistols',()=>{
 const game=sim(6,storage(),'ghju');
 for(const i of [1,2,3])game.ownedWeapons.add(i);
 game.setCarriedWeapons([7,1]);game.weaponIndex=7;
 game.weaponOffers.push({index:3,x:game.player.x,z:game.player.z,elevation:game.player.elevation});
 assert.equal(game.collectWeapon(),true);
 assert.deepEqual(game.carriedWeapons,[7,3,5]);assert.equal(game.weaponIndex,3);
 assert.equal(game.ownedWeapons.has(1),true);assert.equal(game.canEquipWeapon(1),false);
});

test('old three-slot saves restore the previously selected long gun with the hero’s sidearm',()=>{
 const store=storage();
 store.setItem('pink-wars-hideout-v1-ghju',JSON.stringify({version:1,owned:[0,1,2,7,8],selectedWeapon:2,missionWeapons:[8,1,2],
  activeLoadout:{level:3,slots:[8,1,2],selected:2}}));
 assert.deepEqual(readHideoutProfile('ghju',store).missionWeapons,[7,2,5]);
 const mission=sim(3,store,'ghju');assert.equal(applyHideoutPreparation(mission,{storage:store}),true);
 assert.deepEqual(mission.carriedWeapons,[7,2,5]);assert.equal(mission.weaponIndex,2);
});

test('the dorsal display is vertical and flat; independent hero sidearm counts are preserved',()=>{
 const gun={userData:{createStowed:index=>{
  const item=new T.Group();item.name='Arme emportée / '+index;
  item.add(new T.Mesh(new T.BoxGeometry(.06,.12,.8)));return item;
 }}};
 for(const [hero,sidearm,hipCount] of [['lylu',0,1],['ghju',7,2]]){
  const back=new T.Group(),hips=new T.Group(),mount=createBackRack(T,back,hips,{hero});
  const dorsals=()=>back.children.filter(node=>node.name.startsWith('Arme emportée'));
  const holstered=()=>hips.children.filter(node=>node.name.startsWith('Pistolet en étui'));
  mount.update(gun,[sidearm,8,2],null);
  assert.equal(dorsals().length,1);assert.equal(holstered().length,hipCount);
  const muzzle=new T.Vector3(0,0,-1).applyQuaternion(dorsals()[0].quaternion);
  assert.ok(muzzle.y<-.999&&Math.abs(muzzle.x)<1e-8&&Math.abs(muzzle.z)<1e-8);
  const localTop=new T.Vector3(0,1,0).applyQuaternion(dorsals()[0].quaternion);
  assert.ok(Math.abs(localTop.x)>.999&&Math.abs(localTop.z)<1e-8,'broad side lies across the back');
  const box=new T.Box3().setFromObject(dorsals()[0]);assert.ok(Math.abs(box.getCenter(new T.Vector3()).x)<1e-8);
  const bareDepth=dorsals()[0].position.z;
  mount.update(gun,[sidearm,8,2],null,undefined,{packMounted:true});
  assert.ok(dorsals()[0].position.z>bareDepth+.2,'selected rifle clears the high-mounted pack');
  assert.equal(holstered().length,hipCount);

  mount.update(gun,[sidearm,8],sidearm);
  assert.equal(dorsals().length,1);assert.equal(holstered().length,0);
  mount.update(gun,[sidearm,8],8);
  assert.equal(dorsals().length,0);assert.equal(holstered().length,hipCount);
 }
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
