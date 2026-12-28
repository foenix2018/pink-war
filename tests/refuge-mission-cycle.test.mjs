import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beginRefugeCycle,readRefugeCycle,cycleAction,cycleChecklist,authorizeRefugeDeparture,finishRefugeMission,missionReturnURL,requiresRefugePreparation,cycleTarget,sphereFor} from '../dist/refuge-mission-cycle.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('four independent station actions are mandatory, persisted and must match the equipped gear',()=>{
 for(const hero of ['ghju','lylu']){
  const storage=mem(),level=5,weapon=hero==='ghju'?7:0;
  assert.ok(requiresRefugePreparation(hero,{level,storage}));
  beginRefugeCycle(hero,{level,storage});assert.equal(cycleChecklist(readRefugeCycle(hero,storage)).length,4);
  for(const [a,v] of [['suit',3],['weapon',weapon],['sphere',true]]){
   assert.ok(cycleAction(hero,a,v,{storage}));
   assert.equal(authorizeRefugeDeparture(hero,{level,suit:3,weapon,storage}),false);
  }
  assert.equal(cycleAction(hero,'brief',4,{storage}),false);
  assert.ok(cycleAction(hero,'brief',5,{storage}));
  assert.equal(authorizeRefugeDeparture(hero,{level,suit:1,weapon,storage}),false);
  assert.equal(authorizeRefugeDeparture(hero,{level,suit:3,weapon:8,storage}),false);
  assert.ok(authorizeRefugeDeparture(hero,{level,suit:3,weapon,storage}));
  assert.equal(requiresRefugePreparation(hero,{level,storage}),false);
  assert.equal(requiresRefugePreparation(hero,{level:6,storage}),true);
  assert.equal(readRefugeCycle(hero==='ghju'?'lylu':'ghju',storage),null);
  assert.equal(sphereFor(hero),hero==='ghju'?'gaby':'cara');
 }
});
test('finish and reload return actual equipment; all three deposits must precede new preparation',()=>{
 const storage=mem(),h='ghju';
 beginRefugeCycle(h,{level:5,storage});
 for(const [a,v] of [['suit',3],['weapon',8],['sphere',true],['brief',5]])cycleAction(h,a,v,{storage});
 assert.ok(authorizeRefugeDeparture(h,{level:5,suit:3,weapon:8,storage}));
 finishRefugeMission(h,{level:5,suit:3,weapon:7,storage});
 assert.equal(readRefugeCycle(h,storage).weapon,7);
 assert.match(missionReturnURL(h,{level:5,storage,search:'?quality=high'}),/planque.html.*entrance=mission-cycle/);
 assert.equal(beginRefugeCycle(h,{level:6,storage}).phase,'returning');
 assert.equal(cycleChecklist(readRefugeCycle(h,storage)).length,3);
 for(const a of ['stow-weapon','stow-sphere']){
  assert.ok(cycleAction(h,a,null,{storage,nextLevel:6}));
  assert.equal(cycleAction(h,'suit',3,{storage}),false);
 }
 assert.ok(cycleAction(h,'stow-suit',null,{storage,nextLevel:6}));
 assert.equal(readRefugeCycle(h,storage).phase,'preparing');
 assert.equal(readRefugeCycle(h,storage).level,6);
 assert.equal(cycleChecklist(readRefugeCycle(h,storage)).length,4);
 finishRefugeMission(h,{level:5,storage});
 assert.equal(readRefugeCycle(h,storage).phase,'preparing');
});
test('Creuset retains N1 authorization; the three interludes are distinct deployments; N20 does not resurrect the sacrificed sphere',()=>{
 for(const [before,key] of [[2,'creuset'],[9,'sables-muets'],[13,'signature'],[17,'ordre-contre-attaque']])assert.deepEqual(cycleTarget(before,{before,key}),{level:before-1,beat:key});
 const storage=mem(),hero='lylu';beginRefugeCycle(hero,{level:1,storage});for(const [a,v] of [['suit',1],['weapon',0],['sphere',true],['brief',1]])cycleAction(hero,a,v,{storage});
 authorizeRefugeDeparture(hero,{level:1,suit:1,weapon:0,storage});
 assert.equal(requiresRefugePreparation(hero,{level:1,beat:'creuset',storage}),false);
 const end=mem();finishRefugeMission(hero,{level:20,suit:6,weapon:8,storage:end});
 assert.equal(readRefugeCycle(hero,end).sphere,false);
 assert.equal(cycleChecklist(readRefugeCycle(hero,end)).length,2);
});
test('canonical engine guard redirects fresh story missions; replay, creator, QA and valid legacy resume remain free',()=>{
 const storage=mem();assert.match(missionCycleRedirect(4,'chapter',{storage,search:'?character=lylu&source=campaign&quality=high'}),/planque.html.*character=lylu.*quality=high/);
 for(const q of ['?source=campaign&creator=play','?source=campaign&debug=1','?aerial=1&source=campaign','?source=refuge-lab'])assert.equal(missionCycleRedirect(4,'chapter',{storage,search:q}),null);
 storage.setItem('pink-wars-story-mode-v1','replay');assert.equal(missionCycleRedirect(4,'chapter',{storage,search:'?source=campaign'}),null);
 storage.setItem('pink-wars-story-mode-v1','story');assert.equal(requiresRefugePreparation('ghju',{level:4,storage,legacyResume:true}),false);
});
test('refuge real stations and movements, guard in all numbered engines, mandatory return routes',()=>{
 const p=src('planque.js');
 for(const a of ["changeCycle('suit',level)","changeCycle('stow-suit')","changeCycle('weapon',index)","changeCycle('stow-weapon')","changeCycle('sphere')","changeCycle('stow-sphere')","changeCycle('brief',cycleState.level)","authorizeRefugeDeparture(characterId"])assert.ok(p.includes(a),a);
 for(const [level,file] of [[1,'m01bis-play'],[2,'m02bis-play'],[5,'ligne9'],[7,'niveau7'],...Array.from({length:18},(_,i)=>i+3).filter(n=>n!==5&&n!==7).map(n=>[n,'niveau'+n])])assert.ok(src(file+'.js').includes('await requireMissionCycleEntry('+level+')'),file);
 assert.match(src('hideout-links.js'),/mandatoryReturn\|\|hideoutURL/);
 assert.match(src('hideout-showcase-assets.js'),/id===carriedSphere/);
});

test('actual ArenaGame keeps the chosen long gun and suit on launch and reload',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {configureNanoForge,saveNanoProfile}=await import('../dist/nano-forge.js');
 const {prepareHideoutDeparture,applyHideoutPreparation,readHideoutProfile}=await import('../dist/hideout-state.js');
 for(const hero of ['ghju','lylu']){
  const storage=mem(),level=10,weapon=2;
  function make(){const g=new ArenaGame([],()=>.5,null,hero);g.configureWeaponAccess({mode:'campaign',level});g.nano=null;configureNanoForge(g,{storage});return g;}
  const hub=make();hub.inHideout=true;hub.nano.profile.suitStage=4;hub.nano.profile.equippedSuit=4;hub.nano.profile.discovered.push('tenue-2','tenue-3','tenue-4');assert.ok(saveNanoProfile(hub));
  hub.ownedWeapons.add(weapon);hub.hideoutLoadout=[hero==='ghju'?7:0,weapon,5];hub.weaponIndex=weapon;
  beginRefugeCycle(hero,{level,storage});
  for(const [a,v] of [['suit',4],['weapon',weapon],['sphere',true],['brief',level]])assert.ok(cycleAction(hero,a,v,{storage}));
  assert.ok(prepareHideoutDeparture(hub,{level,armorLevel:4,storage,now:1}));
  assert.equal(readHideoutProfile(hero,storage).activeLoadout.selected,weapon);
  assert.ok(authorizeRefugeDeparture(hero,{level,suit:4,weapon,storage}));
  const mission=make();assert.ok(applyHideoutPreparation(mission,{storage}));assert.equal(mission.weaponIndex,weapon);assert.equal(mission.suitStage,4);
  const resumed=make();assert.ok(applyHideoutPreparation(resumed,{storage}));assert.equal(resumed.weaponIndex,weapon);assert.equal(resumed.suitStage,4);
 }
});
test('N19 requires a jetpack-compatible selected suit before departure, not silently equipping another',()=>{
 const storage=mem(),hero='ghju',level=19,weapon=7;
 beginRefugeCycle(hero,{level,storage});
 for(const [a,v] of [['suit',1],['weapon',weapon],['sphere',true],['brief',level]])cycleAction(hero,a,v,{storage});
 assert.equal(authorizeRefugeDeparture(hero,{level,suit:1,weapon,storage}),false);
 cycleAction(hero,'suit',3,{storage});
 assert.ok(authorizeRefugeDeparture(hero,{level,suit:3,weapon,storage}));
});
test('a suspended story checklist never blocks the replay loadout',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');const {configureNanoForge}=await import('../dist/nano-forge.js');const {prepareHideoutDeparture}=await import('../dist/hideout-state.js');
 const storage=mem(),hero='ghju';beginRefugeCycle(hero,{level:4,storage});storage.setItem('pink-wars-story-mode-v1','replay');
 const hub=new ArenaGame([],()=>.5,null,hero);hub.configureWeaponAccess({mode:'campaign',level:4});hub.nano=null;configureNanoForge(hub,{storage});hub.inHideout=true;hub.hideoutLoadout=[7,5];
 assert.ok(prepareHideoutDeparture(hub,{level:4,storage}));assert.equal(readRefugeCycle(hero,storage).phase,'preparing');
});
test('the real packed N20 entry receives custody return, and HTML guards before loading assets',async()=>{
 const {gunzipSync}=await import('node:zlib');
 const {patchM20RefugeCycle}=await import('../dist/m20-refuge-cycle-patch.js');
 const html=src('niveau20.html'),packed=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
 const modules=JSON.parse(gunzipSync(Buffer.from(packed.__gzip__,'base64')));
 const patched=patchM20RefugeCycle(modules['v32-campaign-entry.mjs']);
 assert.match(patched,/missionReturnURL\(selected,\{level:20/);
 assert.match(patched,/location\.assign\(refugeCycleFinalURL\|\|hideoutURL/);
 assert.match(patched,/void playFinalFilm\(\)/);
 assert.ok(html.indexOf('requireMissionCycleEntry(20)')<html.indexOf("const packedText=await Promise.all"));
 assert.doesNotMatch(src('foret.js'),/requireMissionCycleEntry/);
});
