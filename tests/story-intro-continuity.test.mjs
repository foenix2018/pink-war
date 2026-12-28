import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storyIntroStep,noterVallee,valleeVue,confirmerArriveeVallee,VALLEE_KEY,VALLEE_ARRIVAL_KEY,planqueDepuisVallee} from '../dist/vallee-route.js';
import {continuationTarget,continuePrequel} from '../dist/m00-continuation.js';
import {KEY,STAGES} from '../dist/m00-playable-state.js';
import {beginRefugeCycle,cycleAction,readRefugeCycle,cycleChecklist,authorizeRefugeDeparture} from '../dist/refuge-mission-cycle.js';
import {valleyCustody,applyValleyCustody} from '../dist/vallee-custody.js';
import {ArenaGame} from '../dist/game-logic.js';
import {configureNanoForge,saveNanoProfile} from '../dist/nano-forge.js';
import {hudSuitState} from '../dist/combat-hud-loadout.js';
import {combatHudState} from '../dist/combat-hud.js';
import {conversation} from '../dist/vallee-gardes.js';
const mem=(entries={})=>{const m=new Map(Object.entries(entries));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),snapshot:()=>JSON.stringify([...m])};};
const complete=(storage,hero)=>storage.setItem(KEY(hero),JSON.stringify({version:3,hero,stage:STAGES.length-1,stageId:'adult-brief',finished:true}));
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('both heroes: interrupted prequel, finished prequel, aborted valley, confirmed refuge',()=>{
 for(const h of ['ghju','lylu']){
  const s=mem();assert.equal(storyIntroStep(h,s),'prequel');
  assert.equal(continuationTarget(s,{hero:h}),null);complete(s,h);
  assert.equal(storyIntroStep(h,s),'vallee');const q=continuePrequel(s,{hero:h,quality:'high',renderer:'webgl'});
  assert.match(q,new RegExp('vallee.html.*character='+h+'.*renderer=webgl.*quality=high'));
  const other=h==='ghju'?'lylu':'ghju';assert.equal(storyIntroStep(other,s),'prequel');
  assert.equal(s.getItem(VALLEE_ARRIVAL_KEY+h),null);assert.equal(readRefugeCycle(h,s),null);
  // A legacy v1 flag written at valley boot is not arrival on its own.
  s.setItem(VALLEE_KEY+h,'1');assert.equal(valleeVue(h,s),false);assert.equal(storyIntroStep(h,s),'vallee');
  assert.match(planqueDepuisVallee({characterId:h,quality:'high',renderer:'webgl'}),/entrance=surface/);
  beginRefugeCycle(h,{level:1,storage:s});noterVallee(h,s);
  assert.equal(storyIntroStep(h,s),null);assert.equal(valleeVue(h,s),true);assert.equal(cycleChecklist(readRefugeCycle(h,s)).length,4);
  assert.match(continuationTarget(s,{hero:h,quality:'high',renderer:'webgl'}),/index.html\?screen=chapters.*renderer=webgl.*quality=high/);
  assert.equal(authorizeRefugeDeparture(h,{level:1,suit:1,weapon:h==='ghju'?7:0,storage:s}),false);
  assert.equal(storyIntroStep(other,s),'prequel');
 }
});
test('legacy completed, already-in-refuge V1, and replay do not force a new intro',()=>{
 const old=mem({'pink-wars-last-cleared':'3'});complete(old,'ghju');assert.equal(storyIntroStep('ghju',old),null);
 const legacy=mem({[VALLEE_KEY+'ghju']:'1'});beginRefugeCycle('ghju',{level:1,storage:legacy});assert.equal(storyIntroStep('ghju',legacy),null);
 const s=mem({'pink-wars-story-mode-v1':'replay'});complete(s,'lylu');assert.equal(storyIntroStep('lylu',s),null);assert.match(continuePrequel(s,{hero:'lylu'}),/screen=chapters&character=lylu/);
});
function makeGame(hero,storage){
 const g=new ArenaGame([],()=>.5,null,hero);g.mode='campaign';g.inHideout=true;configureNanoForge(g,{storage,allowCreator:false});return g;
}
test('first walk is civil with no phantom gun, shield, companion or jetpack; nothing persists',()=>{
 for(const hero of ['ghju','lylu']){
  const s=mem(),game=makeGame(hero,s),before=s.snapshot(),c=valleyCustody(hero,s);
  assert.equal(c.suit,null);assert.equal(c.weapon,null);assert.equal(c.sphere,false);
  const hud=applyValleyCustody(game,c);assert.equal(hudSuitState(hud).level,0);assert.equal(combatHudState(hud).capacity,0);
  assert.equal(game.player.shield,0);assert.equal(game.player.jetpackEnabled,false);assert.equal(game.player.doubleJumpEnabled,false);assert.deepEqual(game.player.carriedWeapons,[]);
  assert.equal(s.snapshot(),before);assert.equal(game.nano.storage,null);
 }
});
test('chosen armor, weapon and sphere survive free walk and return, not merely owned gear',()=>{
 const s=mem(),h='lylu',g=makeGame(h,s);g.nano.profile.suitStage=6;g.nano.profile.equippedSuit=6;g.nano.profile.discovered.push(...[2,3,4,5,6].map(n=>'tenue-'+n));assert.ok(saveNanoProfile(g));
 beginRefugeCycle(h,{level:19,storage:s});
 for(const [a,v] of [['suit',5],['weapon',8],['sphere',true]])assert.ok(cycleAction(h,a,v,{storage:s}));
 const c=valleyCustody(h,s,'?depuis=planque'),saved=s.snapshot();assert.equal(c.suit,5);assert.equal(c.weapon,8);assert.ok(c.sphere);
 const hud=applyValleyCustody(makeGame(h,s),c);assert.equal(hudSuitState(hud).level,5);assert.equal(hudSuitState(hud).duration,10);assert.equal(combatHudState(hud).weapon,hud.weapon.name);assert.equal(hud.weaponIndex,8);
 assert.equal(s.snapshot(),saved);assert.equal(readRefugeCycle(h,s).brief,false);
 const injured=makeGame(h,s);injured.nextWave=Infinity;applyValleyCustody(injured,{...c,health:72,shield:18});for(let i=0;i<240;i++)injured.step(.05,{});assert.equal(injured.player.hp,72);assert.equal(injured.player.shield,18);
 cycleAction(h,'stow-suit',null,{storage:s});cycleAction(h,'stow-sphere',null,{storage:s});assert.equal(valleyCustody(h,s).suit,null);assert.equal(valleyCustody(h,s).sphere,false);
});
test('post N20 valley cannot spawn the sacrificed sphere even with a legacy loaded cycle',()=>{
 const s=mem({'pink-wars-last-cleared':'20'});beginRefugeCycle('ghju',{level:20,storage:s});cycleAction('ghju','sphere',true,{storage:s});
 assert.equal(valleyCustody('ghju',s).sphere,false);s.setItem('pink-wars-story-mode-v1','replay');assert.equal(valleyCustody('ghju',s).sphere,false);
});
test('actual entry routes, destination receipt and common HUD are wired, not valley boot',()=>{
 const valley=src('vallee-play.js'),refuge=src('planque.js'),entry=src('entry.js');
 assert.doesNotMatch(valley,/noterVallee/);assert.match(refuge,/firstFrameDone=true;ready=true;if\(fromSurface\)confirmerArriveeVallee/);
 assert.match(entry,/debutHistoire\(\)==='vallee'/);assert.match(valley,/applyValleyCustody\(game,custody\)/);assert.match(valley,/mountCombatHud\(/);assert.match(valley,/hud.update\(hudGame,/);assert.match(valley,/custody.sphere\?createCampaignPlayerCompanion/);assert.match(valley,/createCivilHero\(scene/);
});

test('guard conversation acknowledges sphere on its dock or present rather than inventing equipment',()=>{const a=conversation('bastien','ghju','arrivee',false,{spherePresent:false,armored:false});assert.match(a.sujets[2][0],/Où est GAB-1/);assert.match(a.sujets[2][1],/socle/);const b=conversation('bastien','lylu','guerre',false,{spherePresent:true});assert.match(b.sujets[2][1],/CAR-14 entend/);assert.match(conversation('bastien','ghju','apres',true,{spherePresent:false}).sujets[2][1],/Pardon/);});

test('free exploration and incomplete prequel cannot commit an intro receipt',()=>{const s=mem(),h='ghju';beginRefugeCycle(h,{level:1,storage:s});const plan=(depuis)=>new URL(planqueDepuisVallee({characterId:h,depuis}),'https://x').searchParams;assert.equal(confirmerArriveeVallee(plan('film'),h,s),false);assert.equal(storyIntroStep(h,s),'prequel');complete(s,h);assert.equal(confirmerArriveeVallee(plan('planque'),h,s),false);assert.equal(storyIntroStep(h,s),'vallee');assert.equal(confirmerArriveeVallee(plan('film'),h,s),true);assert.equal(storyIntroStep(h,s),null);});

test('preparation checklist and interaction notification use separate responsive rows',()=>{const p=src('planque.js'),c=src('planque.css');assert.match(p,/getBoundingClientRect\(\).bottom\+8/);assert.match(p,/new ResizeObserver\(positionCycleNotice\)/);assert.match(c,/var\(--mission-cycle-notice-top,0px\)/);assert.match(src('planque.html'),/id="mission-cycle-status" role="status" aria-live="polite"/);});
