import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DROP_LEVELS,JETPACK_STAGE,missionMinimumSuit,suitCapabilities} from '../dist/armor-progression.js';
import {launchMinimumSuit} from '../dist/creator-mode.js';
import {ArenaGame} from '../dist/game-logic.js';
import {meleeCombo,updateMelee,meleeDamageOn,meleeBlow} from '../dist/armor-combat.js';
import {heroFlightFlags} from '../dist/hero-capabilities.js';
import {STRIKES,strikePhase,STRIKE_LENGTH} from '../dist/lylu-civil-motion.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');

test('une mission à largage exige une tenue à jetpack, et elle seule',()=>{
 assert.deepEqual([...DROP_LEVELS],[19]);
 assert.equal(missionMinimumSuit(19),JETPACK_STAGE);assert.equal(missionMinimumSuit(18),1);
 assert.ok(suitCapabilities(JETPACK_STAGE).jetpack);assert.ok(!suitCapabilities(JETPACK_STAGE-1).jetpack);
 assert.equal(launchMinimumSuit('niveau19.html?a=1'),3);assert.equal(launchMinimumSuit('ile.html'),3);assert.equal(launchMinimumSuit('niveau1bis.html'),1);
});
test('la tenue imposée ne touche pas au profil et vaut aussi hors mode créateur',()=>{
 const s=lire('nano-forge.js');assert.match(s,/Math\.max\(worn,least\)/);assert.match(s,/!game\.inHideout\?missionMinimumSuit/);
 assert.match(lire('creator-mode.js'),/option\.disabled=stage\.level<least/);
});
test('un robot léger encaisse trois coups avant de tomber',()=>{
 for(const hp of [60,140,150]){
  let vie=hp,n=0;const e={maxHp:hp};for(const k of ['butt','punch','kick','butt','punch','kick']){vie-=meleeDamageOn(e,k,80);n++;if(vie<=0)break;}
  assert.ok(n>=4,`${hp} PV : ${n} coups`);
 }
 assert.equal(meleeDamageOn({maxHp:5000},'butt',80),80,'les gros gabarits gardent les dégâts habituels');
 assert.ok(meleeDamageOn({maxHp:60},'butt',240,true)<60,'même de dos, pas de disparition au premier coup');
});
test('le geste en cours est publié pour le héros vu de l’extérieur',()=>{
 const g=new ArenaGame();g.enableArmorShield();g.state='playing';meleeCombo(g,{x:0,z:-1});g.time+=.1;updateMelee(g);
 assert.equal(meleeBlow(g).kind,'butt');assert.equal(heroFlightFlags(g.player).melee.kind,'butt');
 g.time+=2;updateMelee(g);assert.equal(heroFlightFlags(g.player).melee,undefined);
});
test('chaque page qui pose l’arme en vue FPS y ajoute le geste',()=>{
 for(const f of ['ile-play.js','m01-creuset-play.js','niveau19.js','niveau21.js','rebuilt-fps-viewmodel.js'])assert.match(lire(f),/MELEE_POSE\.apply\(/,f);
});
test('un ennemi abattu tombe : aucun niveau ne l’efface sans passer par les effets',()=>{
 assert.match(lire('ile-play.js'),/abattus\.delete\(id\)\)ruines\?\.kill/);
 for(const f of ['enemy-destruction-fx.js','enemy-destruction-nano.js'])assert.match(lire(f),/userData\?\.human&&model\.userData\.die/,f);
});
test('mains nues : le mouvement suit les coups et tient la garde ensuite',()=>{
 STRIKES.forEach((s,i)=>{assert.equal(strikePhase(i,0),s.at);assert.ok(strikePhase(i,s.delay)<STRIKE_LENGTH);assert.equal(strikePhase(i,9),null);});
 assert.equal(strikePhase(3,.1),strikePhase(0,.1));
});
