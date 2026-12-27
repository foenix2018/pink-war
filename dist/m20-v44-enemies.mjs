/* Campaign 20 V43 — staged reinforcements & authentic existing game models.
   Coordinates below are V32 architectural local metres, translated only once.
   No geometry is created here: the official factory supplies every actor. */
import {createEnemyFactory} from './enemies.js';
import {configureUnit} from './ligne9-mission.js';
import {PROBE} from './aerial-probes.js';
import {probeRotorMaxHp} from './probe-damage.js';
import {ensureEnemyBubble} from './projected-shield-logic.js';
import {footprintContains,solidCollider} from './world-collision.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-nano.js?v=nano-v2-1';

const WAVE=20,ORIGIN={x:-140,z:105};
const world=([x,z,y])=>({x:x+ORIGIN.x,z:z+ORIGIN.z,y});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const GROUPS=[
 {id:'hangar',phase:'centralDown',label:'HANGAR · GARDE ORDRE',trigger:[0,28,12],range:38,
  bounds:[-31,34,-26,27],waves:[
   [['stalker',-11,13],['stalker',11,10],['probe',18,15],['synth',-14,6]],
   [['stalker',-19,10],['bulwark',15,12],['stalker',1,5],['probe',21,9]],
   [['seer',-12,9],['synth',11,7],['stalker',-21,13],['stalker',19,14]]]},
 {id:'power',phase:'centralRoom',label:'CENTRALE · SÉCURITÉ ACTIVE',trigger:[-8,20,-4],range:30,
  bounds:[-32,38,-21,22],waves:[
   [['stalker',-2,7],['synth',13,9],['bulwark',-17,5],['seer',8,7]],
   [['stalker',-12,9],['synth',14,8],['stalker',3,4],['probe',-8,7]],
   [['bulwark',-17,8],['seer',13,8],['stalker',0,1],['synth',-5,6]]]},
 {id:'gallery-a',phase:'gallery',label:'MÉMOIRES · PREMIÈRE PATROUILLE',trigger:[41,0,12],range:18,
  bounds:[37,70,-7,7],waves:[
   [['stalker',51,-4],['seer',57,3],['synth',63,-3],['stalker',67,3]],
   [['probe',55,3],['stalker',56,-3],['seer',64,-3],['synth',68,3]]]},
 {id:'gallery-b',phase:'gallery',label:'MÉMOIRES · SECONDE PATROUILLE',trigger:[76,0,12],range:19,
  bounds:[69,99,-7,7],waves:[
   [['synth',87,-3],['stalker',93,3],['probe',96,-4],['seer',87,3]],
   [['stalker',88,-3],['synth',95,3],['bulwark',92,-3],['stalker',96,3]],
   [['seer',88,3],['probe',94,-3]]]},
 {id:'ring',phase:'approach',label:'CONVERGENCE · GARDE DU NOYAU',trigger:[103,4,12],range:15,
  bounds:[103,128,-20,12],waves:[
   [['stalker',110,-2],['seer',113,1],['synth',112,-6],['probe',115,6]],
   [['stalker',112,4],['synth',117,-6],['stalker',110,-3],['seer',117,4]],
   [['probe',112,-6],['stalker',113,2]]]},
 {id:'technical',phase:'down',label:'SAS · DERNIER DÉTACHEMENT',trigger:[144,8,-2.65],range:12,
  bounds:[136,151,-14,14],waves:[
   [['stalker',146,-4],['synth',140,-7],['seer',146,-8],['stalker',140,-3]],
   [['stalker',146,-4],['synth',140,-7],['seer',146,-8],['probe',140,-3]]]}
].map(g=>({...g,trigger:world(g.trigger),units:g.waves.flatMap((w,wave)=>w.map(([form,x,z])=>({form,wave,...world([x,z,g.trigger[2]])}))),waveSizes:g.waves.map(w=>w.length),bounds:[g.bounds[0]+ORIGIN.x,g.bounds[1]+ORIGIN.x,g.bounds[2]+ORIGIN.z,g.bounds[3]+ORIGIN.z]}));
export const V32_ENCOUNTERS=GROUPS;
const QUIET=new Set(['boss','back','ascend','terrace','done']);
const GROUPS_BY_PHASE=new Map();
for(const g of GROUPS){const a=GROUPS_BY_PHASE.get(g.phase)||[];a.push(g);GROUPS_BY_PHASE.set(g.phase,a);}
const SPAWN_OFFSETS=[{x:0,z:0}];
for(const d of [2.4,4.2,6.1])for(let i=0;i<12;i++){const a=i*Math.PI*2/12;SPAWN_OFFSETS.push({x:Math.cos(a)*d,z:Math.sin(a)*d});}
const SUPPORT_OFFSETS=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
const kindKey=e=>[e.form,Number(!!e.elite),Number(!!e.ranged)].join(':');
const authoredVariant=u=>({form:u.form,elite:!!u.elite,ranged:u.form==='probe'||['stalker','seer','synth','listener','bulwark','se04','sentinel'].includes(u.form)});

// These rectangular holes contain the moving cab, landing or narrow service
// opening, and remain excluded while an elevator/door happens to be open.
const EXCLUDE=[
 [-13, -5,18,29], // station lift approaches
 [125.5,134.5,18,31], // Prime lift & landing
 [102,122,13,21], // descending maintenance stairs
 [126,134,13.4,19.5], // sas throat
 [151,157,-1,8] // ramp throat
].map(([x0,x1,z0,z1])=>[x0+ORIGIN.x,x1+ORIGIN.x,z0+ORIGIN.z,z1+ORIGIN.z]);
const inside=(q,b,r=0)=>q.x>=b[0]+r&&q.x<=b[1]-r&&q.z>=b[2]+r&&q.z<=b[3]-r;
const excluded=(q,r=0)=>EXCLUDE.some(b=>inside(q,b,-r));
const radius=form=>form==='bulwark'?1.04:form==='probe'?.92:.85;
function floorSupported(game,q,r=.6){
 for(const [dx,dz] of SUPPORT_OFFSETS){
  const y=game.surfaceHeight(q.x+dx*r,q.z+dz*r,game.time,q.y+.24);
  if(!Number.isFinite(y)||Math.abs(y-q.y)>.27)return false;
 }
 return true;
}
export function clearV32Spawn(game,q,form,bounds,others=[],player=game.player){
 const r=radius(form);
 if(!inside(q,bounds,r+.15)||excluded(q,r+.2)||!floorSupported(game,q,r*.81))return false;
 if(player&&distance(q,player)<7.2)return false;
 if(others.some(e=>distance(q,e)<2.8&&Math.abs(q.y-(e.homeHeight??e.elevation??q.y))<1.6))return false;
 const bottom=q.y+(form==='probe'?1.8:0),top=bottom+(form==='probe'?2.15:2.33);
 return !(game.obstacles||[]).some(b=>solidCollider(b)&&!b.walkableSurface&&footprintContains(b,q.x,q.z,r+.08)&&(b.y||0)+b.height>bottom+.10&&(b.y||0)<top);
}
export function chooseV32Spawn(game,unit,group,others,player=game.player){
 // The authored guard posts have precedence; small offsets accommodate real
 // collider variations. A failed search is deferred rather than phasing into
 // a wall, through a railing, or out of a lift cabin.
 for(const step of SPAWN_OFFSETS){
  const q={...unit,x:unit.x+step.x,z:unit.z+step.z};
  if(player&&distance(q,player)>37)continue;
  if(clearV32Spawn(game,q,unit.form,group.bounds,others,player))return q;
 }
 return null;
}
function materials(T){
 const m=(c,r=.6,v=.4)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:v}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 return {monster:m(0x3d4955,.62,.48),monsterFace:m(0x0b1119,.5,.4),cyan:glow(0xff3a4c),rose:glow(0xff4fa1),violet:glow(0xff6a3d),pale:glow(0xffc2c8)};
}
function movementLimit(game,g){
 return (x,z,r,e)=>{const q={x,z,y:g.trigger.y};return inside(q,g.bounds,Math.min(.4,r))&&!excluded(q,Math.min(.48,r))&&floorSupported(game,q,Math.min(.45,r*.6));};
}
export function createV32Enemies(T,scene,game,{notice=()=>{},camera=null,renderer=null,low=false,detail=low?'medium':'high',onSound=null,factory=null,requestIdle=globalThis.requestIdleCallback?.bind(globalThis),cancelIdle=globalThis.cancelIdleCallback?.bind(globalThis)}={}){
 const models=new Map(),progress=new Map(),valleyModels=new Map(),dormant=new Map(),sleeping=new Map();
 const warmPool=new Map(),knownGeometry=new WeakSet(),live=new Set(),killIds=new Set(),compiledKeys=new Set();
 const maxWarm=low?6:8, maxLive=low?5:7;
 const metrics={prepared:0,missionCold:0,missionReused:0,valleyBuilds:0,asleep:0,wakes:0,idlePrepared:0,safePrepared:0,compileRequested:0,compileCompleted:0,compileError:0,poolPeak:0,preparedDisposed:0,wavesOpened:0,peakAlive:0,warmDeferred:0};
 let presentPlayer=game.player,disposed=false,activePhase=null,nextSpawnAt=0,valley=null,scheduled=null,warmReady=false,warmElapsed=0,generation=0,warmQuiet=false;
 const real=factory||createEnemyFactory(materials(T),{detail});
 const fx=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:low?4:7,maxParticles:low?70:140,onSound});
 function buildModel(e,reason){
  const m=real.create(e.elite,e.ranged,e.form);
  if(!m?.isObject3D)throw Error('Modèle de campagne absent : '+e.form);
  m.name='ORDRE · '+e.form;
  m.traverse(o=>{if(o.isMesh){
    o.castShadow=false;o.receiveShadow=true;
    const g=o.geometry;if(g&&!knownGeometry.has(g)){knownGeometry.add(g);if(!g.boundingSphere)g.computeBoundingSphere?.();if(!g.boundingBox)g.computeBoundingBox?.();}
  }});
  m.updateMatrixWorld(true);
  if(reason==='valley')metrics.valleyBuilds++;else if(reason==='cold')metrics.missionCold++;else metrics.prepared++;
  return m;
 }
 const warmCount=()=>{let n=0;for(const list of warmPool.values())n+=list.length;return n;};
 function warmPlan(){
  // Prioritize the next real wave on the current floor, not skipped earlier rooms.
  const nearby=GROUPS.filter(g=>g.phase===activePhase&&Math.abs(game.player.elevation-g.trigger.y)<1.1&&distance(game.player,g.trigger)<=g.range);
  const phase=GROUPS.filter(g=>g.phase===activePhase&&!nearby.includes(g));
  const ordered=[...nearby,...phase,...GROUPS.filter(g=>!nearby.includes(g)&&!phase.includes(g))];
  const plan=[];
  for(const g of ordered){const done=progress.get(g.id)?.done;for(let i=0;i<g.units.length;i++){
    if(done?.has(i))continue;
    plan.push(authoredVariant(g.units[i]));if(plan.length===maxWarm)return plan;
  }}
  return plan;
 }
 function pendingWarm(){
  const available=new Map([...warmPool].map(([key,list])=>[key,list.length]));
  const counts=new Map();
  for(const e of warmPlan()){const key=kindKey(e);counts.set(key,(counts.get(key)||0)+1);if(counts.get(key)>(available.get(key)||0))return e;}
  return null;
 }
 function reconcileWarm(){
  if(warmCount()<maxWarm||!pendingWarm())return;
  const want=new Map();for(const e of warmPlan()){const key=kindKey(e);want.set(key,(want.get(key)||0)+1);}
  // Only release unspawned reserved rigs at a lull. Never touch live/retained ones.
  for(const [key,list] of warmPool)if(list.length>(want.get(key)||0)){
   const discarded=list.pop();discarded.dispatchEvent({type:'removed'});metrics.preparedDisposed++;return;
  }
 }
 function keepWarm(e,reason){
  if(disposed||warmCount()>=maxWarm||!e)return null;
  const key=kindKey(e),m=buildModel(e,'prepared');
  let list=warmPool.get(key);if(!list)warmPool.set(key,list=[]);list.push(m);
  metrics.poolPeak=Math.max(metrics.poolPeak,warmCount());if(reason==='idle')metrics.idlePrepared++;if(reason==='safe')metrics.safePrepared++;
  return m;
 }
 function modelFor(e){
  const key=kindKey(e),list=warmPool.get(key);
  if(list?.length){metrics.missionReused++;return list.shift();}
  // Never delay an authorised encounter even when idle work has not completed.
  return buildModel(e,'cold');
 }
 function cancelWarm(){generation++;if(scheduled!==null){cancelIdle?.(scheduled);scheduled=null;}}
 function primeOne(e){
  if(!e||warmCount()>=maxWarm)return null;
  return keepWarm(e,'boot');
 }
 function compilePrepared(m,e){
  if(disposed)return null;
  const key=kindKey(e);
  if(!m||!renderer?.compileAsync||!camera||compiledKeys.has(key))return null;
  compiledKeys.add(key);metrics.compileRequested++;
  try{return Promise.resolve(renderer.compileAsync(m,camera,scene)).then(()=>{metrics.compileCompleted++;},()=>{metrics.compileError++;});}
  catch{metrics.compileError++;return null;}
 }
 async function prepareInitial({yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0)),shaderBudgetMs=1200}={}){
  if(disposed)return;
  // Prepare exact units in the upcoming encounters within the bounded reserve.
  const compile=[];
  const queueCompile=(m,e)=>{if(!m)return;const ready=m.userData?.s19V3?.ready;if(ready){compile.push(Promise.resolve(ready).catch(()=>false).then(()=>compilePrepared(m,e)));}else{const c=compilePrepared(m,e);if(c)compile.push(c);}};
  while(!disposed&&warmCount()<maxWarm){const e=pendingWarm();if(!e)break;const m=primeOne(e);if(!m)break;queueCompile(m,e);await yieldTask();}
  // Shader preparation is optional and bounded; no promise may hold the game indefinitely.
  if(compile.length){let timer;await Promise.race([Promise.allSettled(compile),new Promise(resolve=>{timer=setTimeout(resolve,shaderBudgetMs);})]);clearTimeout(timer);}
  warmReady=!disposed;
 }
 function warmStep(dt,quietWindow){
  warmQuiet=quietWindow;
  if(disposed||!warmReady||!quietWindow)return;
  reconcileWarm();if(warmCount()>=maxWarm)return;
  if(typeof requestIdle==='function'&&typeof cancelIdle==='function'){
   if(scheduled!==null||!pendingWarm())return;
   const token=generation;
   scheduled=requestIdle(deadline=>{scheduled=null;if(disposed||token!==generation||!warmReady||!warmQuiet||game.state!=='playing'||game.enemies.filter(e=>e.v32Guard&&e.hp>0).length>2||(game.bullets?.length||0)>6)return;
    if((deadline?.timeRemaining?.()??0)<4)return;
    const e=pendingWarm();if(e){const m=keepWarm(e,'idle');if(m)compilePrepared(m,e);}
   });
  }else if(dt>0&&dt<=.04){
   // Safari fallback: at most one model in a calm frame per 0.5 s,
   // and no new allocation if a frame is already running slowly.
   warmElapsed+=dt;if(warmElapsed>=.5){warmElapsed=0;const e=pendingWarm(),m=keepWarm(e,'safe');if(m)compilePrepared(m,e);}
  }
 }
 function sleepModel(id,m){
  if(sleeping.has(id))return;
  // Do NOT remove the root: native rigs dispose their skeleton and optics on 'removed'.
  const saved=[];m.traverse(o=>{saved.push([o,o.matrixAutoUpdate,o.matrixWorldAutoUpdate]);o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});
  sleeping.set(id,{saved,visible:m.visible});m.visible=false;metrics.asleep++;
 }
 function wakeModel(id,m){
  const state=sleeping.get(id);if(!state)return;
  for(const [o,a,b] of state.saved){o.matrixAutoUpdate=a;o.matrixWorldAutoUpdate=b;}
  m.visible=state.visible;sleeping.delete(id);metrics.wakes++;
 }

 function reset(){
  // ArenaGame.reset replaces player and all owned simulation arrays. Preserve
  // unrelated actor entries (Prime owns its own native boss logic).
  game.enemies=game.enemies.filter(e=>!e.v32Guard);
  cancelWarm();warmElapsed=0;
  for(const m of models.values())m.removeFromParent();models.clear();sleeping.clear();progress.clear();dormant.clear();fx.reset();presentPlayer=game.player;activePhase=null;nextSpawnAt=0;
 }
 function spawn(g,u){
  const old=game.enemies.length;
  game.wave=WAVE;game.spawned=Number.isFinite(game.spawned)?game.spawned:0;
  // Same native ArenaGame spawn/configuration path as the original N20.
  const prevPolicy=game.campaignArrivalPolicy,previous=game.activePortals;
  game.campaignArrivalPolicy=false;
  try{
   game.toSpawn=1;game.activePortals=[{id:'m20-v32-'+g.id,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.spawnEnemy();
  }finally{game.activePortals=previous;game.campaignArrivalPolicy=prevPolicy;game.toSpawn=0;game.spawnTimer=Infinity;game.nextWave=Infinity;}
  const e=game.enemies.at(-1);
  if(!e||game.enemies.length!==old+1)return false;
  configureUnit(e,u,WAVE);
  const floor=u.y,probe=u.form==='probe';Object.assign(e,{
   v32Guard:g.id,m20Group:'v32-'+g.id,homeX:u.x,homeZ:u.z,homeHeight:floor,elevation:floor+(probe?PROBE.hover:0),
   grounded:!probe,verticalSpeed:0,awareness:'search',lastKnownX:game.player.x,lastKnownZ:game.player.z,lastKnownHeight:game.player.elevation,
   attackTimer:1.05+(e.id%3)*.25,alertedUntil:game.time+8,yaw:Math.atan2(game.player.x-u.x,game.player.z-u.z)+Math.PI,
   arrivalPending:false,arrivalVisible:true,worldCanWalk:movementLimit(game,g)
  });
  // spawnEnemy can pick a different archetype internally before configureUnit.
  // Refresh only form-specific native data, preserving the shared engine state.
  if(probe){e.rotorHp=Array(4).fill(probeRotorMaxHp(WAVE,e.elite));e.rotorDestroyed=Array(4).fill(false);e.crashing=false;}
  else{delete e.rotorHp;delete e.rotorDestroyed;delete e.crashing;}
  if(game.projectedShieldsEnabled){e.projectedShieldInitialised=false;e.shield=0;e.shieldCapacity=0;ensureEnemyBubble(e);}
  // Native spawn event needs the final authored placement for spatial sound.
  const evt=game.events?.findLast?.(v=>v.type==='spawn'&&v.id===e.id);
  if(evt)Object.assign(evt,{x:e.x,y:e.elevation+e.aimHeight,z:e.z});
  return true;
 }
 function sync(dt=0){
  if(disposed)return;
  if(presentPlayer!==game.player)reset();
  live.clear();killIds.clear();
  for(const evt of game.events||[])if(evt.type==='kill')killIds.add(evt.id);
  for(const e of game.enemies){
   if(e.hp<=0||e.arrivalPending&&!e.arrivalVisible)continue;
   live.add(e.id);let m=models.get(e.id);
   if(!m){m=modelFor(e);models.set(e.id,m);scene.add(m);}
   else wakeModel(e.id,m);
   m.position.set(e.x,e.elevation,e.z);m.rotation.y=e.yaw||0;
   m.userData.animate?.(game.time,e.phase,true,e,game.time);fx.mark(e,m,dt);
  }
  for(const [id,m]of models)if(!live.has(id)){
   if(killIds.has(id)){
    wakeModel(id,m);dormant.delete(id);
    fx.kill(m,{id,form:m.userData.form,x:m.position.x,z:m.position.z,groundY:robotFallGround(game,m.position.x,m.position.y,m.position.z)});
    models.delete(id);
   }else if(dormant.has(id)){sleepModel(id,m);}
   else {wakeModel(id,m);m.removeFromParent();models.delete(id);}
  }
  fx.update(dt);
 }
 function update(phase,dt=0){
  if(disposed)return;
  if(presentPlayer!==game.player)reset();
  activePhase=phase;
  if(game.state!=='playing')return;
  const p=game.player,quiet=QUIET.has(phase);
  // Preserve uneliminated guards on their floors without spending AI/render
  // time on a distant room. Return to that floor and they still have their HP.
  // Never bring remote defenders into Prime's arena or the quiet ending.
  for(let i=0;i<game.enemies.length;){
   const e=game.enemies[i];
   if(e.v32Guard&&e.hp>0&&(quiet||Math.abs((e.homeHeight??e.elevation)-p.elevation)>5.5||distance(e,p)>59)){
    dormant.set(e.id,e);game.enemies.splice(i,1);
   }else i++;
  }
  if(quiet)return;
  let aliveTotal=0,aliveNear=0;
  for(const e of game.enemies)if(e.v32Guard&&e.hp>0){aliveTotal++;if(Math.abs((e.homeHeight??e.elevation)-p.elevation)<1.5)aliveNear++;}
  for(const [id,e]of dormant){
   if(Math.abs((e.homeHeight??e.elevation)-p.elevation)<=2.1&&distance(e,p)<43){
    if(aliveTotal>=maxLive)break;
    e.lastKnownX=p.x;e.lastKnownZ=p.z;e.lastKnownHeight=p.elevation;e.awareness='search';e.attackTimer=Math.max(e.attackTimer||0,.6);
    game.enemies.push(e);dormant.delete(id);aliveTotal++;if(Math.abs((e.homeHeight??e.elevation)-p.elevation)<1.5)aliveNear++;
   }
  }
  warmStep(dt,aliveNear===0||(aliveNear<=2&&(game.bullets?.length||0)<=6));
  for(const g of GROUPS_BY_PHASE.get(phase)||[]){
   if(Math.abs(p.elevation-g.trigger.y)>1.05||distance(p,g.trigger)>g.range)continue;
   const pending=progress.get(g.id)||{done:new Set(),wave:-1,nextWaveAt:0,waitingSince:null};progress.set(g.id,pending);
   if(pending.done.size===g.units.length||game.time+1e-6<nextSpawnAt)continue;
   if(aliveTotal>=maxLive)continue;
   const remaining=g.units.findIndex((_,i)=>!pending.done.has(i));if(remaining<0)continue;
   const nextWave=g.units[remaining].wave;
   if(nextWave>pending.wave){
    const same=game.enemies.filter(e=>e.v32Guard===g.id&&e.hp>0).length;
    if(same>2){pending.nextWaveAt=0;continue;}
    if(!pending.nextWaveAt)pending.nextWaveAt=game.time+(nextWave===0?0:1.6);
    if(game.time+1e-6<pending.nextWaveAt)continue;
    pending.wave=nextWave;pending.nextWaveAt=0;metrics.wavesOpened++;
    notice(nextWave===0?g.label:g.label+' · RENFORTS '+(nextWave+1)+'/'+g.waveSizes.length,2.1);
   }
   for(let i=remaining;i<g.units.length;i++){
    const u=g.units[i];if(u.wave!==pending.wave)break;if(pending.done.has(i))continue;
    const site=chooseV32Spawn(game,u,g,game.enemies,p);
    if(!site)continue;
    // Wait briefly for a prepared exact rig at a wave boundary, then fall back
    // to the native factory rather than leaving gameplay stuck in slow frames.
    const key=kindKey(authoredVariant(u));if(warmReady&&!warmPool.get(key)?.length){
     pending.waitingSince??=game.time;
     if(game.time-pending.waitingSince<(low?2.2:1.4)){metrics.warmDeferred++;break;}
    }
    if(spawn(g,site)){
     pending.done.add(i);nextSpawnAt=game.time+(low?.52:.4);aliveNear++;aliveTotal++;
     metrics.peakAlive=Math.max(metrics.peakAlive,aliveTotal);warmQuiet=false;pending.waitingSince=null;
     break;
    }
   }
  }
 }
 // The valley already simulates turret hazards, mobile defenders, damage,
 // cover, checkpoints and the two-guard access gate. Replace only the old
 // primitive visual shells with existing official campaign actor models.
 function createValleyRig(u,slot){
  const form=u.flight?'probe':'stalker',m=buildModel({elite:false,ranged:true,form},'valley');
  m.userData.valleyUnitId=u.id;m.visible=false;scene.add(m);
  slot.m=m;slot.dead=false;slot.prior=null;slot.entity={id:-1000-u.slot,form,rotorDestroyed:[false,false,false,false]};
 }
 function bindValley(v){
  valley=v;
  for(const u of v?.patrols?.units||[]){
   if(valleyModels.has(u))continue;
   u.mesh.userData.pwCampaignOwnsProbe=true;const previous=u.mesh.children.slice();for(const child of previous)child.visible=false;
   const slot={m:null,previous,prior:null,dead:false,entity:null};
   createValleyRig(u,slot);valleyModels.set(u,slot);
  }
 }
 function valleyKill(u,from=game.player){
  if(!u||!Number.isFinite(u.x+u.y+u.z))return;
  const slot=valleyModels.get(u);
  if(slot){
   if(slot.dead)return;
   const m=slot.m;m.visible=true;m.position.set(u.x,u.y,u.z);m.rotation.set(0,u.mesh.rotation.y+Math.PI,0);m.updateMatrixWorld(true);
   slot.dead=true;fx.kill(m,{id:slot.entity.id,form:slot.entity.form,x:u.x,z:u.z,groundY:valley.groundAt?.(u.x,u.z)??u.y,from});
  }else if(!u.nativeFxDeath){
   u.nativeFxDeath=true;fx.burstAt({id:u.id,form:'turret',x:u.x,y:u.y+1.25,z:u.z},u.y);
  }
 }
 function syncValley(dt=0){
  if(disposed||!valley)return;
  for(const [u,slot]of valleyModels){
   if(!Number.isFinite(u.x+u.y+u.z)){if(!slot.dead)slot.m.visible=false;continue;}
   if(u.disabled){valleyKill(u);continue;}
   if(slot.dead)createValleyRig(u,slot);
   const t=game.time,prior=slot.prior;
   const dx=prior&&dt>0?(u.x-prior.x)/dt:0,dz=prior&&dt>0?(u.z-prior.z)/dt:0;
   if(prior){prior.x=u.x;prior.z=u.z;}else slot.prior={x:u.x,z:u.z};
   const m=slot.m;m.visible=true;m.position.set(u.x,u.y,u.z);m.rotation.set(0,u.mesh.rotation.y+Math.PI,u.flight?u.mesh.rotation.z:0);
   const e=slot.entity;e.rotorDestroyed.fill(false);
   e.hp=u.hp;e.maxHp=u.hits;e.awareness=u.phase==='firing'?'engaged':u.phase==='tracking'?'search':'patrol';e.phase=u.slot*.84;
   e.x=u.x;e.z=u.z;e.elevation=u.y;e.yaw=m.rotation.y;e.grounded=!u.flight;e.motionX=dx;e.motionZ=dz;e.chargeProgress=u.charge||0;e.attackTimer=.35;
   m.userData.animate?.(t,e.phase,true,e,t);m.updateMatrixWorld(true);fx.mark(e,m,dt);
  }
  fx.update(dt);
  let calm=true;for(const u of valleyModels.keys())if(u.phase==='firing'||u.phase==='tracking'){calm=false;break;}
  warmStep(dt,calm);
 }
 function dispose(){
  if(disposed)return;reset();disposed=true;cancelWarm();
  for(const list of warmPool.values())for(const m of list){
   // These pristine models never had a parent, so dispatch the original native
   // removal lifecycle explicitly once to release skeleton/optics/async asset hooks.
   m.dispatchEvent({type:'removed'});metrics.preparedDisposed++;
  }
  warmPool.clear();
  for(const [u,{m,previous}]of valleyModels){m?.removeFromParent();for(const child of previous)child.visible=true;}
  valleyModels.clear();fx.dispose?.();
 }
 return {update,sync,reset,dispose,bindValley,syncValley,valleyKill,prepareInitial,snapshot:()=>({fx:fx.stats(),phase:activePhase,groups:Object.fromEntries([...progress].map(([k,v])=>[k,v.done.size])),alive:game.enemies.filter(e=>e.v32Guard&&e.hp>0).length,dormant:dormant.size,modelStats:{...metrics,preparedInPool:warmCount(),attached:models.size,sleeping:sleeping.size,maxWarm,maxLive}})};
}
