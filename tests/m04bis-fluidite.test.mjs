import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
import {createJanusDoorSync} from '../dist/m04bis-performance.js';
import {createArrivalModelWarmup,rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from '../dist/campaign-arrivals.js';

const makeDoor=id=>{const d=L.DOORS.find(v=>v.id===id);return d&&L.doorCollider(d);};
const ids=list=>list.filter(o=>o.door).map(o=>o.door);
const rows=list=>list.map(b=>[b.kind,b.x,b.z,b.hx,b.hz,b.y,b.height,b.door]);
function start({hero='ghju',headless=false}={}){
 const base=L.buildCollisions(), traversal=L.createTraversal();traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
 const game=new ArenaGame(base,()=>.41,traversal,hero);
 game.configureWeaponAccess({mode:'campaign',level:4});game.campaignArrivalPolicy=true;
 const pose=game.player;
 let plan=base,physicalBlocks=new Set(ids(base)),updates=0;
 const sync=createJanusDoorSync(base,makeDoor);
 function apply(){const next=sync(plan,physicalBlocks);if(next){updates++;game.replaceObstacles(next);}}
 const mission=createM04Mission({game,characterId:hero,hooks:headless?{}:{applyObstacles:next=>{plan=next;apply();}}});
 mission.start();
 const go=(x,z,y=traversal.height(x,z))=>Object.assign(game.player??pose,{x,z,elevation:y,grounded:true});
 const use=id=>{const it=L.INTERACTIONS.find(v=>v.id===id);go(it.x,it.z,it.y);return mission.interact()?.id;};
 const advance=sec=>{game.time+=sec;mission.update();};
 return {mission,game,go,use,advance,get updates(){return updates;},clearDoor:id=>{physicalBlocks.delete(id);apply();},restoreDoor:id=>{physicalBlocks.add(id);apply();}};
}

test('new Janus raster exactly matches the existing AI grid in every authored door state and on sloped forms',()=>{
 const doorIds=ids(L.buildCollisions());
 const special=[
  {x:8,z:4,y:3,hx:1.55,hz:5.7,height:1,collisionYaw:.81,slope:.5,navPad:.71},
  {shape:'disc',x:8,z:8,y:0,hx:2,hz:.4,height:3},
  {x:30,z:30,y:0,hx:2,hz:1,height:4,collisionYaw:.9,walkableSurface:true},
 ];
 const game=new ArenaGame([],()=>.4,L.createTraversal());
 for(let mask=0;mask<(1<<doorIds.length);mask++){
  const raw=[...L.buildCollisions({open:doorIds.filter((_,i)=>mask&(1<<i))}),...special];
  game.replaceObstacles(raw);
  assert.deepEqual(rasterizeCampaignGround(game.obstacles),game.navigation.solid,`door mask ${mask}`);
 }
});

test('same collision signs, exact positions and ramps across both Janus door transitions',()=>{
 const base=L.buildCollisions(),sync=createJanusDoorSync(base,makeDoor);
 assert.equal(sync(base,ids(base)),null);
 const unlocked=L.buildCollisions({open:['sas']});
 assert.equal(sync(unlocked,ids(base)),null);
 const physicallyOpen=sync(unlocked,ids(unlocked));
 assert.deepEqual(rows(physicallyOpen),rows(unlocked));
 assert.equal(sync(unlocked,ids(unlocked)),null);
 assert.deepEqual(rows(sync(base,ids(base))),rows(base));
 const restored=L.buildCollisions({open:['sas','maintenance']});
 assert.deepEqual(rows(sync(restored,ids(restored))),rows(restored));
 assert.equal(sync(restored,ids(restored)),null);
});

test('mission progression and real gate thresholds preserve authored enemies for both heroes',()=>{
 for(const hero of ['ghju','lylu']){
  const s=start({hero}),{game,mission}=s;
  assert.equal(s.use('poste'),'poste');assert.equal(mission.groups().rondesCour.deployed,L.ENCOUNTERS.rondesCour.units.length);
  s.advance(.1);assert.equal(s.use('scanner'),'scanner');assert.equal(s.updates,0);
  assert.ok(ids(game.obstacles).includes('sas'));assert.equal(mission.groups().cour.deployed,L.ENCOUNTERS.cour.units.length);
  assert.ok(game.enemies.filter(e=>e.mission==='cour').every(e=>e.arrivalPending&&!e.arrivalVisible));
  s.clearDoor('sas');assert.equal(s.updates,1);assert.ok(!ids(game.obstacles).includes('sas'));
  game.enemies=game.enemies.filter(e=>e.mission!=='cour');s.advance(.1);assert.equal(mission.stageId,'relais');
  s.go(-67,33);s.advance(.1);assert.equal(mission.groups().hangar.deployed,L.ENCOUNTERS.hangar.units.length);
  game.enemies=[];assert.equal(s.use('relais-ouest'),'relais-ouest');
  s.advance(4.1);assert.ok(mission.pending.includes('hangar2'));s.advance(3.21);assert.equal(mission.groups().hangar2.deployed,L.ENCOUNTERS.hangar2.units.length);
  game.enemies=[];s.advance(15);rearmRelay(mission,'relais-ouest');
  s.go(68,31);s.advance(.1);assert.equal(mission.groups().atelier.deployed,L.ENCOUNTERS.atelier.units.length);
  game.enemies=[];assert.equal(s.use('relais-est'),'relais-est');
  s.advance(4.1);s.advance(3.21);assert.equal(mission.groups().atelier2.deployed,L.ENCOUNTERS.atelier2.units.length);
  game.enemies=[];s.advance(15);rearmRelay(mission,'relais-est');assert.equal(mission.stageId,'maintenance');assert.equal(s.updates,1);
  assert.ok(ids(game.obstacles).includes('maintenance'));s.clearDoor('maintenance');assert.equal(s.updates,2);
  assert.ok(!ids(game.obstacles).includes('maintenance'));assert.equal(mission.groups().retour.deployed,L.ENCOUNTERS.retour.units.length);
  s.go(0,-55);s.advance(.1);assert.equal(mission.stageId,'stabilisateurs');
  assert.equal(mission.groups().anneau.deployed,L.ENCOUNTERS.anneau.units.length);
  assert.equal(mission.guardian.shield,.12);
  for(const name of ['stab-1','stab-2','stab-3']){
   assert.equal(s.use(name),name);
   s.advance(L.HOLDS[name]+.1);s.advance(3.21);
   assert.ok(mission.done.includes(name));
  }
  assert.equal(mission.guardian.shield,1);
  game.enemies=[];s.advance(.1);assert.equal(mission.stageId,'journal');
  assert.equal(s.use('console'),'console');assert.ok(mission.completed);
 }
});

test('prefabricated rigs are bound to entity identity, limited to one creation per frame and never visible early',()=>{
 const built=[],removed=[];
 const wave=L.ENCOUNTERS.cour.units.map((u,id)=>({...u,id,arrivalPending:true,arrivalVisible:false}));
 const warm=createArrivalModelWarmup(e=>{built.push(e);return {hero:e};},o=>removed.push(o),{limit:3});
 warm.tick(wave);assert.equal(built.length,1);assert.equal(visibleCampaignEnemies({enemies:wave}).length,0);
 warm.tick(wave);warm.tick(wave);warm.tick(wave);
 assert.equal(built.length,3);assert.equal(warm.stats().peak,3);
 wave[1].arrivalVisible=true;assert.equal(activeCampaignEnemies({enemies:wave}).length,0);
 assert.equal(visibleCampaignEnemies({enemies:wave})[0],wave[1]);assert.equal(warm.take(wave[1]).hero,wave[1]);
 warm.tick(wave);assert.equal(built.length,4);warm.tick(wave.slice(2));assert.equal(removed.length,1);
 const reusedId={...wave[0]};
 assert.equal(warm.take(reusedId).hero,reusedId);
 warm.reset();assert.equal(warm.stats().waiting,0);
 assert.equal(warm.stats().reused,1);
});

test('actual Janus enemy factory produces the same scene graph when the next wave is prepared offscreen',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createEnemyFactory}=await import('../dist/enemies.js');
 const {configureUnit}=await import('../dist/ligne9-mission.js');
 const Material=T.MeshStandardMaterial,Glow=T.MeshBasicMaterial;
 const mats={monster:new Material(),monsterFace:new Material(),cyan:new Glow(),rose:new Glow(),violet:new Glow(),pale:new Glow()};
 const factory=createEnemyFactory(mats);
 const build=e=>factory.create(e.elite,e.ranged,e.form);
 const squad=L.ENCOUNTERS.cour.units.map((unit,id)=>{
  const e={id,elevation:0,arrivalPending:true,arrivalVisible:false};configureUnit(e,unit,L.ENCOUNTERS.cour.wave);return e;
 });
 const warm=createArrivalModelWarmup(build,()=>{});
 for(let i=0;i<squad.length;i++)warm.tick(squad);
 function describe(o){const data=[];o.traverse(v=>data.push([v.type,v.name,v.geometry?.attributes.position?.count,v.geometry?.index?.count,v.material?.type]));return data;}
 const scene=new T.Scene();
 for(const e of squad){
  const prepared=warm.take(e),normal=build(e);
  assert.equal(prepared.parent,null);assert.deepEqual(describe(prepared),describe(normal));
  assert.equal(typeof prepared.userData.animate,typeof normal.userData.animate);
  scene.add(prepared);assert.equal(prepared.parent,scene);
 }
 assert.equal(warm.stats().reused,squad.length);
 assert.equal(warm.stats().immediate,0);
});
