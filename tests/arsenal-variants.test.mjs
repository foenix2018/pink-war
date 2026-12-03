import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {configureNanoForge,discoverNanoBlueprint,readNanoProfile} from '../dist/nano-forge.js';
import {makeWeaponAttachment} from '../dist/weapon-attachment-models.js';
import {createNexusV9} from '../dist/nexus-v9.js';
import {createThornV8} from '../dist/thorn-v8.js';
import {createCharacterKit} from '../dist/soldier.js';
import {weaponOptic,buildGun} from '../dist/weapons.js';
const fresh=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
function game(store,level=4,hero='lylu'){
 const g=new ArenaGame([],()=>.5,null,hero);
 g.configureWeaponAccess({mode:'campaign',level});
 g.nano=null;configureNanoForge(g,{storage:store});
 g.inHideout=true;g.nextWave=Infinity;g.toSpawn=0;
 return g;
}

test('Prisme and Impulsion unlock independently, persist per hero, and actually change aim and reload',()=>{
 const storage=fresh(),hub=game(storage),i=8;
 assert.ok(hub.selectWeapon(i));
 assert.equal(hub.setNanoWeaponPart(i,'optic','prism'),false);
 assert.equal(hub.setNanoWeaponPart(i,'magazine','pulse'),false);
 assert.ok(discoverNanoBlueprint(hub,'capaciteur'));
 assert.ok(hub.setNanoWeaponPart(i,'magazine','pulse'));
 assert.equal(hub.setNanoWeaponPart(i,'optic','prism'),false);
 assert.ok(discoverNanoBlueprint(hub,'recycleur'));
 assert.ok(hub.setNanoWeaponPart(i,'optic','prism'));
 assert.equal(hub.setNanoWeaponPart(5,'magazine','pulse'),false);
 assert.deepEqual(readNanoProfile('lylu',storage).weaponParts[i],{optic:'prism',magazine:'pulse'});
 assert.deepEqual(readNanoProfile('ghju',storage).weaponParts,{});
 const mission=game(storage);mission.inHideout=false;mission.selectWeapon(i);
 assert.equal(weaponOptic(mission.weapon).magnification,1.8);
 assert.equal(mission.weapon.capacity,Math.round(WEAPONS[i].capacity*.8));
 assert.equal(mission.weapon.reload,WEAPONS[i].reload*.74);
 assert.equal(mission.setNanoWeaponPart(i,'magazine','standard'),false);
 mission.ammo[i]=1;assert.ok(mission.reload());
 assert.ok(mission.reloadRemaining<WEAPONS[i].reload);
 for(let n=0;n<40;n++)mission.step(.04,{});
 assert.equal(mission.ammo[i],mission.weapon.capacity);
});

test('legacy mounts load unchanged, and moving to a smaller magazine clamps current ammo',()=>{
 const storage=fresh();
 storage.setItem('pink-wars-nanoforge-v1-lylu', JSON.stringify({version:1,discovered:['matrice','stabilisateur','capaciteur'],weaponParts:{8:{optic:'survey',magazine:'extended'}}}));
 const g=game(storage),i=8;g.selectWeapon(i);g.ammo[i]=g.weapon.capacity;
 assert.equal(weaponOptic(g.weapon).magnification,3);
 assert.equal(g.weapon.capacity,45);
 assert.equal(g.weapon.reload,WEAPONS[i].reload*1.12);
 assert.ok(g.setNanoWeaponPart(i,'magazine','pulse'));
 assert.equal(g.weapon.capacity,29);
 assert.equal(g.ammo[i],29);
});
test('fictional assemblies are distinct finite 3D geometry with reusable templates',()=>{
 const prism=makeWeaponAttachment('prism'),pulse=makeWeaponAttachment('pulse'),extended=makeWeaponAttachment('extended');
 for(const part of [prism,pulse,extended]){
  assert.ok(part.children.length>=6);
  assert.ok(part.children.every(m=>m.geometry.getAttribute('position').array.every(Number.isFinite)));
  assert.equal(part.children[0].geometry,makeWeaponAttachment(part.name).children[0].geometry);
 }
 assert.equal(prism.children[0].geometry.type,'ExtrudeGeometry');
 assert.notEqual(pulse.children[0].geometry.getAttribute('position').count,extended.children[0].geometry.getAttribute('position').count);
 assert.ok(new T.Box3().setFromObject(pulse).getSize(new T.Vector3()).y<new T.Box3().setFromObject(extended).getSize(new T.Vector3()).y);
});

test('installed energy cells follow the existing game reload, and the original mount remains removable',()=>{
 const solid=c=>new T.MeshStandardMaterial({color:c}),neon=c=>new T.MeshBasicMaterial({color:c});
 const gun=buildGun({mats:{dark:solid(1),steel:solid(2),armor:solid(3),armorLight:solid(4),rose:neon(5),pale:neon(6),violet:neon(7),cyan:neon(8)},gloves:createCharacterKit(new T.Texture()).gloves,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}});
 for(const index of [1,3,8]){
  gun.userData.setVariant(index);
  const model=gun.userData.weaponModels[index],weaponSpec={...WEAPONS[index],optic:'prism',magazine:'pulse'};
  gun.userData.setCombatState({weaponSpec});
  const cell=model.getObjectByName('pulse'),rest=cell.position.clone(),original=model.getObjectByName('Reload magazine');
  if(original){
   assert.equal(original.visible,false);
   const socket=original.getObjectByName('Nano magazine socket');
   assert.ok(socket);
   const seat=socket.getWorldPosition(new T.Vector3());
   model.worldToLocal(seat);
   assert.ok(Math.abs(rest.y-seat.y+.03)<1e-6&&Math.abs(rest.z-seat.z)<1e-6);
  }
  const stockOptic=model.getObjectByName('Stock optic');if(stockOptic)assert.equal(stockOptic.visible,false);
  assert.ok(model.getObjectByName('prism'));
  gun.userData.setCombatState({weaponSpec,reloading:true,reloadProgress:.43});
  assert.ok(cell.position.distanceTo(rest)>.01);
  gun.userData.setCombatState({weaponSpec});
  assert.ok(cell.position.distanceTo(rest)<1e-6);
  gun.userData.setCombatState({weaponSpec:WEAPONS[index]});
  assert.equal(model.getObjectByName('pulse'),undefined);
  assert.equal(model.getObjectByName('prism'),undefined);
  if(original)assert.equal(original.visible,true);
  if(stockOptic)assert.equal(stockOptic.visible,true);
 }
});

test('NEXUS and THORN retain their authored aim anchors and mobile draw budgets',()=>{
 const nexus=createNexusV9(),thorn=createThornV8();
 assert.deepEqual(nexus.userData.muzzle,[0,.108,-.600]);
 assert.deepEqual(thorn.userData.muzzle,[0,.12,-.85]);
 assert.ok(nexus.userData.optimizedDrawCalls<=28);
 assert.ok(thorn.userData.optimizedDrawCalls<=8,'removable cell and sight are grouped by material');
 for(const model of [nexus,thorn]){
  assert.ok(model.userData.authoredOptic&&model.userData.ownReticle);
  const c=model.getObjectByName('Nano magazine socket');
  assert.ok(Math.abs(c.getWorldPosition(new T.Vector3()).x)<1e-6);
 }
});
