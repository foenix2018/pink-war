import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {configureNanoForge,fitNanoModule,nanoModuleStatus,readNanoProfile,setRefugeSuitWorn} from '../dist/nano-forge.js';
import {MODULE_FAMILIES,SUIT_MODULES,WEAPON_PARTS,weaponSupportsPart} from '../dist/weapon-attachments.js';
import {makeWeaponAttachment} from '../dist/weapon-attachment-models.js';
import {reticleSegments} from '../dist/nano-reticles.js';
import {buildGun,WEAPON_FRAME,weaponOptic} from '../dist/weapons.js';
import {createCharacterKit} from '../dist/soldier.js';
import {workshopPinLayout} from '../dist/nano-workshop-view.js';
import {nanoWorkshopVRMenu} from '../dist/nano-workshop-panel.js';

const plans=['tenue-2','matrice','stabilisateur','emetteurs','canons','modules-tenue','usinage-nano','assemblage-fin'];
function fixture(initial={}) {
 const values=new Map([['pink-wars-nanoforge-v1-ghju',JSON.stringify({version:1,suitVersion:1,suitStage:2,equippedSuit:2,discovered:plans,balance:1200,...initial})]]);
 const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const game=new ArenaGame();game.configureWeaponAccess({mode:'campaign',level:10});game.nano=null;
 configureNanoForge(game,{storage:store});
 for(const w of [1,5,8])game.ownedWeapons.add(w);
 game.inHideout=true;game.selectWeapon(8);return {game,store};
}

test('the five workshop families each have ten distinct fabricatable or legacy designs with real meshes',()=>{
 assert.deepEqual(Object.keys(MODULE_FAMILIES),['laser','optic','barrel','magazine','suit']);
 for(const catalog of [...Object.values(WEAPON_PARTS),SUIT_MODULES]){
  const designs=Object.entries(catalog).filter(([id])=>id!=='standard');
  assert.equal(designs.length,catalog===WEAPON_PARTS.optic||catalog===WEAPON_PARTS.magazine?11:10);
  for(const [id,part] of designs){
   const model=makeWeaponAttachment(id);
   const bounds=new T.Box3().setFromObject(model);
   assert.equal(model.name,part.label);
   assert.ok(!bounds.isEmpty()&&bounds.getSize(new T.Vector3()).length()>.02);
  }
 }
 assert.equal(new Set(Object.entries(WEAPON_PARTS.optic).filter(([id])=>id!=='prism').map(([,part])=>part.reticle).filter(Boolean)).size,10);
 assert.notDeepEqual(reticleSegments('cross'),reticleSegments('ring'));
});

test('one distinct laser per weapon and one physical copy which can be transferred without a second purchase',()=>{
 const {game,store}=fixture();
 assert.equal(fitNanoModule(game,'laser','laser-ambre',5),false);
 assert.ok(fitNanoModule(game,'laser','laser-ambre',8));
 assert.equal(game.nano.profile.balance,1155);
 assert.equal(game.weapon.spread,WEAPONS[8].spread*WEAPON_PARTS.laser['laser-ambre'].spread);
 assert.equal(fitNanoModule(game,'laser','laser-ambre',8),false);
 assert.ok(fitNanoModule(game,'laser','laser-ambre',1));
 assert.equal(game.nano.profile.balance,1155);
 assert.equal(game.nano.profile.weaponParts[8].laser,undefined);
 assert.ok(fitNanoModule(game,'laser','laser-cyan',1));
 const saved=readNanoProfile('ghju',store);
 assert.equal(saved.weaponParts[1].laser,'laser-cyan');
 assert.deepEqual(saved.fabricatedModules,['laser-ambre','laser-cyan']);
 assert.equal(readNanoProfile('lylu',store).fabricatedModules.length,0);
});

test('muzzle power affects actual projectiles, and optics and cells affect aim and reload',()=>{
 const {game}=fixture();
 assert.ok(fitNanoModule(game,'barrel','canon-iris',8));
 const barrel=WEAPON_PARTS.barrel['canon-iris'];
 game.cooldown=0;
 assert.ok(game.shoot({x:0,y:1,z:22},{x:0,y:0,z:-1}));
 assert.equal(game.bullets.at(-1).damage,WEAPONS[8].damage*barrel.damage);
 assert.equal(game.cooldown,WEAPONS[8].interval*barrel.interval);
 assert.ok(fitNanoModule(game,'optic','optic-croix',8));
 assert.equal(weaponOptic(game.weapon).magnification,1.35);
 assert.ok(fitNanoModule(game,'magazine','chargeur-biflux',8));
 assert.equal(game.weapon.capacity,Math.ceil(WEAPONS[8].capacity*1.12));
 assert.equal(game.weapon.reload,WEAPONS[8].reload*.94);
});

test('outfit modules depend on the manufactured stage and provide their bonus only while worn in the hub',()=>{
 const {game,store}=fixture();
 setRefugeSuitWorn(game,false);
 assert.equal(fitNanoModule(game,'suit','tenue-cellule',1),false);
 assert.ok(fitNanoModule(game,'suit','tenue-cellule',2));
 assert.equal(game.player.suitModule,null);
 assert.equal(game.shieldCapacity,60);
 assert.equal(game.player.doubleJumpEnabled,false);
 setRefugeSuitWorn(game,true);
 assert.equal(game.player.suitModule,'tenue-cellule');
 assert.equal(game.shieldCapacity,72);
 assert.equal(game.player.doubleJumpEnabled,true);
 assert.ok(fitNanoModule(game,'suit','tenue-flexion',2));
 assert.equal(game.nanoStats.movement,1.07);
 assert.equal(game.shieldCapacity,60);
 assert.equal(readNanoProfile('ghju',store).suitModules[2],'tenue-flexion');
});

test('required plans, cash and storage gate purchases, and the same controls work in the VR workshop',()=>{
 const {game,store}=fixture({discovered:['emetteurs'],balance:120});
 assert.equal(nanoModuleStatus(game,'barrel','canon-court',8).enabled,false);
 assert.equal(fitNanoModule(game,'barrel','canon-court',8),false);
 let installed=null;
 const menu=nanoWorkshopVRMenu({game,family:'laser',slot:8,onFamily(){},onSlot(){},onFit:(kind,id,slot)=>{if(fitNanoModule(game,kind,id,slot))installed=id;}});
 assert.equal(menu.title,'Atelier nano');
 const choice=menu.buttons.find(b=>b.label==='Sillage ambre');
 assert.equal(choice.disabled,false);
 store.setItem=()=>{throw Error('quota');};
 choice.onSelect();
 assert.equal(installed,null);assert.equal(game.nano.profile.balance,120);
 assert.equal(game.nano.profile.weaponParts[8],undefined);
 assert.equal(fitNanoModule(game,'laser','laser-glace',8),false);
 assert.equal(game.player.weaponParts,game.nano.profile.weaponParts);
});

test('the workbench copies each weapon and its compatible native mounting points',()=>{
 const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial()]));
 const gun=buildGun({mats,gloves:createCharacterKit(new T.Texture()).gloves,makeFlash:parent=>{
  const flash=new T.Object3D();parent.add(flash);return flash;
 }});
 const before=gun.userData.index;
 for(const [index,frame] of WEAPON_FRAME.entries()){
  const display=gun.userData.createWorkshopDisplay(index);
  assert.equal(display.name,'Inspection / '+frame.id);
  assert.ok(display.children.length>0);
  assert.deepEqual(Object.keys(display.userData.mounts).sort(),Object.keys(WEAPON_PARTS).filter(kind=>weaponSupportsPart(index,kind)).sort());
  assert.ok(Object.values(display.userData.mounts).every(point=>point.toArray().every(Number.isFinite)));
  for(const mesh of display.children)if(mesh.isInstancedMesh)mesh.dispose();
 }
 assert.equal(gun.userData.index,before);
 const stock=gun.userData.createWorkshopDisplay(8),anchor=stock.userData.mounts.barrel.z;
 gun.userData.setWeaponParts(8,{barrel:'canon-iris'});
 const fitted=gun.userData.createWorkshopDisplay(8);
 assert.equal(fitted.userData.mounts.barrel.z,anchor-WEAPON_PARTS.barrel['canon-iris'].length);
 assert.ok(fitted.children.length>stock.children.length);
 for(const display of [stock,fitted])for(const mesh of display.children)if(mesh.isInstancedMesh)mesh.dispose();
 gun.userData.disposeDynamic();
});

test('the workshop labels stay inset at the edges of a portrait frame',()=>{
 for(const kind of ['optic','laser','barrel','magazine','blade']){
  for(const x of [5,186,364])for(const y of [0,125,250]){
   const label=workshopPinLayout(kind,x,y,369,252);
   assert.ok(x+label.labelX>=54&&x+label.labelX<=315);
   assert.ok(y+label.labelY>=25&&y+label.labelY<=225);
   assert.equal(label.length,Math.hypot(label.labelX,label.labelY));
  }
 }
});
