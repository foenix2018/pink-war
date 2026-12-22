import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {ArenaGame,WEAPONS,weaponAllowedForCharacter} from '../dist/game-logic.js';
import {combatEquipmentState} from '../dist/combat-hud.js';
const read=f=>fs.readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

const campaign=(hero,stage,level=12)=>{
 const g=new ArenaGame([],()=>.5);g.reset(hero);g.configureWeaponAccess({mode:'campaign',level});
 g.suitStage=stage;g.setCarriedWeapons([8]);g.state='playing';return g;
};
const shown=(g,hero)=>combatEquipmentState(g,hero).weapons.map(w=>w.index).sort((a,b)=>a-b);

test('tenues 5 et 6 : le HUD propose toutes les armes du personnage, les tenues 1 à 4 gardent l\'emport',()=>{
 for(const hero of ['ghju','lylu']){
  const all=WEAPONS.map((_,i)=>i).filter(i=>weaponAllowedForCharacter(i,hero));
  for(const stage of [1,4])assert.ok(shown(campaign(hero,stage),hero).length<=3,hero+' tenue '+stage);
  for(const stage of [5,6]){
   const g=campaign(hero,stage),owned=[...g.ownedWeapons];
   assert.deepEqual(shown(g,hero),all,hero+' tenue '+stage);
   for(const i of all){if(i!==g.weaponIndex)assert.equal(g.selectWeapon(i),true,hero+' prend '+WEAPONS[i].name);}
   const seen=new Set();for(let n=0;n<all.length;n++){assert.equal(g.cycleWeapon(),true);seen.add(g.weaponIndex);}
   assert.equal(seen.size,all.length,'arme suivante fait le tour');
   assert.deepEqual([...g.ownedWeapons],owned,'les armes possédées ne changent pas');
   g.suitStage=4;assert.ok(shown(g,hero).length<=3,'retour à la tenue 4');
  }
 }
});
test('les armes pas encore introduites restent absentes, l\'arène garde ses vagues',()=>{
 const g=campaign('ghju',5,1);for(const i of shown(g,'ghju'))assert.ok(g.isWeaponAvailable(i));
 assert.ok(!shown(g,'ghju').includes(10),'le SILEX attend le chapitre 3');
 g.mode='arena';assert.equal(g.fullArsenal,false);g.mode='campaign';g.inHideout=true;assert.equal(g.fullArsenal,false);
});
test('le compteur de balles recharge dès l\'appui, même joystick tenu',()=>{
 const hud=read('combat-hud.js');
 assert.match(hud,/class="pw-hud-reload" data-hud-action="reload"/);
 assert.match(hud,/const immediate=[^;]*button===reloadButton/);
 const g=campaign('ghju',5);g.ammo[g.weaponIndex]=1;assert.equal(g.reload(),true);assert.ok(g.reloadRemaining>0);
});
test('OPTIONS : la vue FPS / 3P suit Reprendre dans toutes les pauses, Triangle la change',()=>{
 const pad=read('pause-view.js');assert.match(pad,/export function mountPauseView/);assert.match(pad,/export function mountPausePad/);
 assert.match(read('mission-pause.js'),/main\.append\(resume,\.\.\.\(view\?\[view\]:\[\]\),/);
 for(const f of ['game.js','planque.js'])assert.match(read(f),/mountPauseView\(\$\('resume-button'\)/,f);
 assert.match(read('fracture-menu.js'),/mountPauseView\(dialog\.querySelector\('\[data-pause-action="resume"\]'\)/);
});
