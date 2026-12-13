import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {applySuitLoadout,freshNanoProfile} from '../dist/nano-forge.js';
import {hudSuitState,hudWeaponMode} from '../dist/combat-hud-loadout.js';
import {combatEquipmentState,combatHudState} from '../dist/combat-hud.js';
import {m19GuideGoal} from '../dist/m19bis-hud-guide.js';
import {RAIL_PANEL,RAIL_END} from '../dist/m19bis-rail-plan.js';
import {ARMOR_STAGES} from '../dist/armor-progression.js';
const prepared=(hero='ghju',level=6)=>{
 const game=new ArenaGame([],()=>.5,null,hero);
 game.mode='campaign';game.missionLevel=level;
 game.nano={profile:{...freshNanoProfile(),suitStage:6,discovered:ARMOR_STAGES.slice(1).map(s=>'tenue-'+s.level)}};
 game.enableProjectedShields();
 return game;
};
test('level 6 reference: real ArenaGame enables only the equipment worn, not the chapter or fabricated tier',()=>{
 for(const hero of ['ghju','lylu']){
  const g=prepared(hero,6);
  for(const level of [1,2,3,4,5,6,1]){
   g.nano.profile.equippedSuit=level;applySuitLoadout(g);
   const s=hudSuitState(g);
   assert.equal(s.level,level);
   assert.equal(s.cap.doubleJump,level>=2);
   assert.equal(s.cap.shield,level>=2);
   assert.equal(s.duration,level===6?3:level>=3?2:0);
   assert.equal(s.cap.grapple,level>=4);
   assert.equal(s.cap.arc,level>=6);
   assert.equal(s.cap.lock,level>=6);
   assert.equal(s.fabrication,6);
  }
  g.nano.profile.suitStage=2;g.nano.profile.equippedSuit=6;applySuitLoadout(g);
  assert.equal(hudSuitState(g).level,2);
  assert.equal(hudSuitState(g,{grapple:false,arc:false,lock:false}).cap.lock,false);
 }
});
test('armory upgrades reflect capacity and current weapon mode, not the carried alternatives',()=>{
 const g=prepared();
 g.nanoWeapons=WEAPONS;
 g.weaponIndex=10;g.time=10;g.grenade40ReadyAt=13.8;
 assert.equal(hudWeaponMode(g).label,'40 mm · 4 s');
 g.weaponIndex=7;g.dual.ammo={left:4,right:9};
 assert.equal(hudWeaponMode(g).label,'G 4 · D 9');
 assert.equal(combatHudState(g).launcher40,false);
 g.weaponIndex=5;g.ammo[5]=20;
 assert.equal(combatHudState(g).ammo,0);
 assert.equal(hudWeaponMode(g).kind,'melee');
 g.weaponIndex=3;g.charge=.5;
 assert.equal(hudWeaponMode(g).chargeRatio,.5);
 g.weaponIndex=9;
 assert.match(hudWeaponMode(g).label,/Impulsion · 3 s/);
 const synthetic={characterId:'ghju',carriedWeapons:[0,1,99],canEquipWeapon:i=>i===0,weaponIndex:0,ammo:[5]};
 assert.deepEqual(combatEquipmentState(synthetic).weapons.map(w=>w.index),[0]);
});
test('chapter 19 uses the shared arrow only for actionable targets and the real rail threshold',()=>{
 const p={x:1,z:7};
 assert.deepEqual(m19GuideGoal(p,{phase:'recon'}),{x:-1,z:-13});
 assert.equal(m19GuideGoal(p,{phase:'rail',rail:{moving:true}}),null);
 assert.equal(m19GuideGoal(p,{phase:'rail',rail:{open:true}}),RAIL_END);
 assert.equal(m19GuideGoal(p,{phase:'rail',rail:{}}),RAIL_PANEL);
 assert.equal(m19GuideGoal({...p,z:-115},{phase:'front',remaining:3}),null);
});
