import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {ArenaGame,WEAPONS,starterWeaponIndex} from '../dist/game-logic.js';
import {isDorsalWeapon,missionWeaponSlots} from '../dist/hideout-state.js';
import {combatEquipmentState} from '../dist/combat-hud.js';
const source=p=>file(new URL('../dist/'+p,import.meta.url),'utf8');

test('both heroes retain blade, sidearm and one long gun through resets and old mission slots',()=>{
 for(const [hero,sidearm] of [['ghju',7],['lylu',0]]){
  const g=new ArenaGame([],()=>.5,null,hero);
  g.configureWeaponAccess({mode:'campaign',level:1});
  assert.equal(g.canEquipWeapon(5),true);assert.equal(g.ownedWeapons.has(5),true);assert.equal(g.weaponIndex,starterWeaponIndex(hero));
  assert.deepEqual(missionWeaponSlots(hero,[],()=>false),[sidearm,5]);
  assert.equal(isDorsalWeapon(5),false);
  g.setCarriedWeapons([5,8,2]);assert.equal(g.carriedWeapons.filter(isDorsalWeapon).length,1);
  assert.deepEqual(g.carriedWeapons,[sidearm,8,5]);
  assert.equal(combatEquipmentState(g).weapons.filter(w=>w.name===WEAPONS[5].name).length,1);
  assert.equal(g.selectWeapon(5),true);g.reset(hero);assert.equal(g.canEquipWeapon(5),true);
 }
});
test('prologue-era chapter headers never contain Accueil or the view toggle; both remain in Pause',()=>{
 for(const [html,id] of [['niveau1bis.html','m01-pause-panel'],['niveau2.html','m02-pause-panel'],['niveau2bis.html','m02-pause-panel']]){
  const s=source(html),h=s.match(/<header>[\s\S]*?<\/header>/)?.[0],p=s.match(new RegExp('<dialog id="'+id+'"[\\s\\S]*?<\\/dialog>'))?.[0];
  assert.ok(h&&p,html);assert.doesNotMatch(h,/mission-view|>Accueil</);
  assert.match(p,/id="mission-view"/);assert.match(p,/Retour à l’accueil/);
 }
 assert.doesNotMatch(source('niveau8.js'),/e\.code==='KeyV'/);
 assert.doesNotMatch(source('level2-input.js'),/data-m02="view"/);
 assert.doesNotMatch(source('combat-hud.js'),/className='pw-hud-eclipse-direct pw-glass'/);
 assert.match(source('projected-shield-controls.js'),/button.className='pw-hud-shield-direct pw-glass'/);
});
