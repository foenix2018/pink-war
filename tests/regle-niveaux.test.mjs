// docs/REGLE_NIVEAUX.md : HUD et mouvements communs à tous les niveaux. Les niveaux sont découverts, pas listés : un nouveau est contrôlé d'office.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {combatOuvert} from '../dist/combat-hud.js';
import {ArenaGame} from '../dist/game-logic.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
const dist=new URL('../dist/',import.meta.url),lire=f=>readFileSync(new URL(f,dist),'utf8');
const modules=readdirSync(dist).filter(f=>f.endsWith('.js')&&!/preview|^_tmp/.test(f)).map(f=>[f,lire(f)]);
const niveaux=modules.filter(([f,s])=>f!=='combat-hud.js'&&/mountCombatHud\(/.test(s));
// Zones calmes acceptées : sans arme par scénario. Ajouter une ligne ici est une décision, pas un oubli.
const CALMES=new Map([['i2-play.js','infiltration sans arme'],['vallee-play.js','zone amie, armes rangées']]);
// Moteur de jeu sans HUD de mission : laboratoire, rencontre du niveau 2 (HUD tenu par m02bis-play.js), planque (HUD propre au refuge).
const SANS_HUD=new Set(['companion-lab.js','m02bis-market-play.js','planque.js']);
const PARTOUT={
 'poses du héros (heroFlightFlags)':/heroFlightFlags\(/,
 'mise à couvert (createPlayerCover)':/createPlayerCover\(/,
 'pas de couvert (step)':/[cC]over\.step\(/,
 'course':/sprint/,'accroupi':/crouch/,'visée 3P':/tpsAim|tpsShotRay/,
 'objectif du HUD':/setObjective|setGuide/
};
const COMBAT={
 'coups (melee)':/\.melee\(/,'caméra du combo (meleeCameraYaw)':/meleeCameraYaw\(/,'grenades (throwCharge)':/\.throwCharge\(/,'rechargement':/\.reload\(/
};
test('chaque niveau, présent ou futur, branche tous les mouvements et tout le HUD communs',()=>{
 assert.ok(niveaux.length>=27,'niveaux découverts : '+niveaux.length);
 const trous=[];
 for(const [f,s] of niveaux)for(const [nom,re] of Object.entries(CALMES.has(f)?PARTOUT:{...PARTOUT,...COMBAT}))if(!re.test(s))trous.push(f+' : '+nom);
 assert.deepEqual(trous,[],'voir docs/REGLE_NIVEAUX.md');
 for(const [f,s] of modules)if(/new ArenaGame\(/.test(s)&&!/mountCombatHud\(/.test(s))assert.ok(SANS_HUD.has(f),f+' : niveau sans HUD commun');
});
test('aucun niveau ne retire le HUD de combat ni une commande selon la salle ou la rencontre',()=>{
 for(const [f,s] of niveaux){
  assert.doesNotMatch(s,/combatActions/,f+' : le HUD décide seul, retirer combatActions');
  const calme=s.match(/calme:'([^']*)'/);
  assert.equal(calme?.[1],CALMES.get(f),f+' : zone calme non déclarée dans ce test');
  assert.doesNotMatch(s,/(combat|canFight\(\)|inFight|activeFight\(\)|engaged)&&kind===?'(melee|charge|reload|next)'/,f+' : commande bloquée hors combat');
  assert.doesNotMatch(s,/if\(!(canFight\(\)|[\w?.]*activeAt\(p\)|activeFight\(\))\)return;\s*(sound\(\);|const aim)/,f+' : commandes bloquées hors combat');
 }
});
test('un niveau ne recopie pas une fonction commune',()=>{
 for(const [f,s] of niveaux)assert.doesNotMatch(s,/function (moveInArena|heroFlightFlags|createPlayerCover|meleeCameraYaw|mountCombatHud)\(/,f);
});
test('zone calme : le HUD de combat revient dès qu’un ennemi a repéré le joueur',()=>{
 const g=awareness=>({player:{x:0,z:0},enemies:[{hp:50,x:9,z:0,awareness}]});
 assert.equal(combatOuvert(g('patrol')),true,'sans zone calme, toujours complet');
 assert.equal(combatOuvert(g('patrol'),'zone amie'),false);
 assert.equal(combatOuvert(g('engaged'),'zone amie'),true);
 assert.equal(combatOuvert({player:{x:0,z:0},enemies:[]},'zone amie'),false);
});
test('hors rencontre, un coup part et se termine sans la simulation complète',()=>{
 const g=new ArenaGame([],()=>.5,null,'ghju');g.enemies=[];g.state='playing';heroFlightFlags(g.player);
 assert.notEqual(g.melee(),false);g.time+=1/60;g.stepActions(1/60);
 assert.ok(g.player.meleeBlow,'coup visible sur le héros');
 for(let i=0;i<180;i++){g.time+=1/60;g.stepActions(1/60);}
 assert.ok(!g.player.meleeBlow,'coup terminé');
});
