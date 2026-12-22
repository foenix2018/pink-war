/* Campaign 20 V32 — encounter director & authentic existing game models.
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
  bounds:[-31,34,-26,27],units:[['stalker',-11,13],['stalker',11,10],['probe',18,15]]},
 {id:'power',phase:'centralRoom',label:'CENTRALE · SÉCURITÉ ACTIVE',trigger:[-8,20,-4],range:30,
  bounds:[-32,38,-21,22],units:[['stalker',-2,7],['synth',13,9],['bulwark',-17,5]]},
 {id:'gallery-a',phase:'gallery',label:'MÉMOIRES · PREMIÈRE PATROUILLE',trigger:[41,0,12],range:18,
  bounds:[37,70,-7,7],units:[['stalker',51,-4],['seer',57,3]]},
 {id:'gallery-b',phase:'gallery',label:'MÉMOIRES · SECONDE PATROUILLE',trigger:[76,0,12],range:19,
  bounds:[69,99,-7,7],units:[['synth',87,-3],['stalker',93,3],['probe',96,-4]]},
 {id:'ring',phase:'approach',label:'CONVERGENCE · GARDE DU NOYAU',trigger:[103,4,12],range:15,
  bounds:[103,128,-20,12],units:[['stalker',110,-2],['seer',113,1]]},
 {id:'technical',phase:'down',label:'SAS · DERNIER DÉTACHEMENT',trigger:[144,8,-2.65],range:12,
  bounds:[136,151,-14,14],units:[['stalker',146,-4],['synth',140,-7]]}
].map(g=>({...g,trigger:world(g.trigger),units:g.units.map(([form,x,z])=>({form,...world([x,z,g.trigger[2]])})),bounds:[g.bounds[0]+ORIGIN.x,g.bounds[1]+ORIGIN.x,g.bounds[2]+ORIGIN.z,g.bounds[3]+ORIGIN.z]}));
export const V32_ENCOUNTERS=GROUPS;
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
 for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
  const y=game.surfaceHeight(q.x+dx,q.z+dz,game.time,q.y+.24);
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
 for(const d of [0,2.4,4.2,6.1]){
  const n=d===0?1:12;
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,q={...unit,x:unit.x+Math.cos(a)*d,z:unit.z+Math.sin(a)*d};
   if(player&&distance(q,player)>37)continue;
   if(clearV32Spawn(game,q,unit.form,group.bounds,others,player))return q;
  }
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
export function createV32Enemies(T,scene,game,{notice=()=>{},camera=null,low=false,detail=low?'medium':'high',onSound=null,factory=null}={}){
 const models=new Map(),progress=new Map(),valleyModels=new Map(),dormant=new Map();
 let presentPlayer=game.player,disposed=false,activePhase=null,nextSpawnAt=0,valley=null;
 const real=factory||createEnemyFactory(materials(T),{detail});
 const fx=createEnemyDestructionFX(T,scene,{camera,low,maxDeaths:low?4:7,maxParticles:low?70:140,onSound});
 function modelFor(e){
  const m=real.create(e.elite,e.ranged,e.form);
  if(!m?.isObject3D)throw Error('Modèle de campagne absent : '+e.form);
  m.name='ORDRE · '+e.form;m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
  return m;
 }
 function reset(){
  // ArenaGame.reset replaces player and all owned simulation arrays. Preserve
  // unrelated actor entries (Prime owns its own native boss logic).
  game.enemies=game.enemies.filter(e=>!e.v32Guard);
  for(const m of models.values())m.removeFromParent();models.clear();progress.clear();dormant.clear();fx.reset();presentPlayer=game.player;activePhase=null;nextSpawnAt=0;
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
  const live=new Set();
  for(const e of game.enemies){
   if(e.hp<=0||e.arrivalPending&&!e.arrivalVisible)continue;
   live.add(e.id);let m=models.get(e.id);
   if(!m){m=modelFor(e);models.set(e.id,m);scene.add(m);}
   m.position.set(e.x,e.elevation,e.z);m.rotation.y=e.yaw||0;
   m.userData.animate?.(game.time,e.phase,true,e,game.time);fx.mark(e,m,dt);
  }
  for(const [id,m]of models)if(!live.has(id)){
   const dead=game.events?.some(e=>e.type==='kill'&&e.id===id);
   if(dead)fx.kill(m,{id,form:m.userData.form,x:m.position.x,z:m.position.z,groundY:robotFallGround(game,m.position.x,m.position.y,m.position.z)});
   else m.removeFromParent();
   models.delete(id);
  }
  fx.update(dt);
 }
 function update(phase,dt=0){
  if(disposed)return;
  if(presentPlayer!==game.player)reset();
  activePhase=phase;
  if(game.state!=='playing')return;
  const p=game.player,quiet=['boss','back','ascend','terrace','done'].includes(phase);
  // Preserve uneliminated guards on their floors without spending AI/render
  // time on a distant room. Return to that floor and they still have their HP.
  // Never bring remote defenders into Prime's arena or the quiet ending.
  for(const e of game.enemies.slice()){
   if(e.v32Guard&&(quiet||Math.abs((e.homeHeight??e.elevation)-p.elevation)>5.5||distance(e,p)>59)){
    dormant.set(e.id,e);game.enemies.splice(game.enemies.indexOf(e),1);
   }
  }
  if(quiet)return;
  for(const [id,e]of dormant){
   if(Math.abs((e.homeHeight??e.elevation)-p.elevation)<=2.1&&distance(e,p)<43){
    if(game.enemies.filter(v=>v.v32Guard&&v.hp>0).length>=5)break;
    e.lastKnownX=p.x;e.lastKnownZ=p.z;e.lastKnownHeight=p.elevation;e.awareness='search';e.attackTimer=Math.max(e.attackTimer||0,.6);
    game.enemies.push(e);dormant.delete(id);
   }
  }
  for(const g of GROUPS){
   if(g.phase!==phase||Math.abs(p.elevation-g.trigger.y)>1.05||distance(p,g.trigger)>g.range)continue;
   const pending=progress.get(g.id)||{done:new Set(),noticed:false};progress.set(g.id,pending);
   if(pending.done.size===g.units.length||game.time+1e-6<nextSpawnAt)continue;
   const alive=game.enemies.filter(e=>e.v32Guard&&e.hp>0&&Math.abs((e.homeHeight??e.elevation)-p.elevation)<1.5);
   if(alive.length>=5)continue;
   for(let i=0;i<g.units.length;i++){
    if(pending.done.has(i))continue;
    const site=chooseV32Spawn(game,g.units[i],g,game.enemies,p);
    if(!site)continue;
    if(spawn(g,site)){
     pending.done.add(i);nextSpawnAt=game.time+.28;
     if(!pending.noticed){notice(g.label,2.4);pending.noticed=true;}
     break;
    }
   }
  }
 }
 // The valley already simulates turret hazards, mobile defenders, damage,
 // cover, checkpoints and the two-guard access gate. Replace only the old
 // primitive visual shells with existing official campaign actor models.
 function bindValley(v){
  valley=v;
  for(const u of v?.patrols?.units||[]){
   if(valleyModels.has(u))continue;
   const m=modelFor({elite:false,ranged:true,form:u.flight?'probe':'stalker'});
   const previous=u.mesh.children.slice();for(const child of previous)child.visible=false;
   m.rotation.y=Math.PI;u.mesh.add(m);valleyModels.set(u,{m,previous,prior:null});
  }
 }
 function syncValley(dt=0){
  if(disposed||!valley)return;
  for(const [u,slot]of valleyModels){
   if(!Number.isFinite(u.x+u.y+u.z))continue;
   const form=u.flight?'probe':'stalker',t=game.time;
   const dx=slot.prior&&dt>0?(u.x-slot.prior.x)/dt:0,dz=slot.prior&&dt>0?(u.z-slot.prior.z)/dt:0;slot.prior={x:u.x,z:u.z};
   const e={id:u.slot+1,form,hp:u.hp,maxHp:u.hits,awareness:u.phase==='firing'?'engaged':u.phase==='tracking'?'search':'patrol',phase:u.slot*.84,
    x:u.x,z:u.z,elevation:u.y,yaw:u.mesh.rotation.y+Math.PI,grounded:!u.flight,motionX:dx,motionZ:dz,chargeProgress:u.charge||0,attackTimer:.35,rotorDestroyed:[false,false,false,false]};
   slot.m.userData.animate?.(t,e.phase,true,e,t);
  }
 }
 function dispose(){
  if(disposed)return;reset();disposed=true;
  for(const [u,{m,previous}]of valleyModels){m.removeFromParent();for(const child of previous)child.visible=true;}
  valleyModels.clear();fx.dispose?.();
 }
 return {update,sync,reset,dispose,bindValley,syncValley,snapshot:()=>({phase:activePhase,groups:Object.fromEntries([...progress].map(([k,v])=>[k,v.done.size])),alive:game.enemies.filter(e=>e.v32Guard&&e.hp>0).length,dormant:dormant.size})};
}
