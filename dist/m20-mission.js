import {primeLiftObstacles,LOWER,SHAFT} from './m20-underground.mjs?v=1';
import {assignAuthoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {PRIME_ENTRY,PRIME_APPROACH,PRIME_GUIDE,PRIME_EXIT,PRIME_GATE,primeInside,primeArenaObstacles} from './m20-prime-arena.js?v=prime-souterrain-1';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {FAREWELL_DURATION,QUIET_RELAYS,farewellPhase} from './m20-farewell-rules.js';
import {usesStation} from './m16-objectives.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import {createPrimeEncounter,PRIME_STAGE,PRIME_POSITION,PRIME_RESERVES,primeColliders} from './m20-prime-rules.js?v=prime-souterrain-1';
import * as L from './m20-layout.js?v=prime-souterrain-1';
import {VEILLE_POST,posteBox} from './m20-poste-ultime.js';
const noop=()=>{};
export function createM20Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage,campaign=false,primeEnabled=false,primeLift=null}={}){
 const zones=createZoneProgression(20,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,resonance:noop,farewellStart:noop,quietStart:noop,primeCue:noop,read:noop,...hooks};
 const done=new Set(),reads=new Set(),groups=new Map();let primeWavePhase=1,primeReady=false,primeAdmitted=false,primeOpened=false,stage=0,completed=false,hold=null,serial=20000,resonance=false,departure=null,quietIndex=0,localRelay=null;
 const key=(campaign?'pink-wars-m20-checkpoint-v1-':'pink-wars-preview-m20-checkpoint-v1-')+characterId;
 const save=()=>{try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],reads:[...reads],quietIndex,...(primeEnabled&&L.STAGES[stage].id===PRIME_STAGE?{prime:prime.save(),primeReady,primeAdmitted}:null)}));}catch{}};
 const prime=primeEnabled?createPrimeEncounter({game,onCheckpoint:save,onNotice:h.notice,onCue:h.primeCue}):null;
 if(prime){
  const previousHit=game.campaignPropTarget,previousImpact=game.onCampaignPropImpact;
  game.campaignPropTarget=(a,b,t,shot)=>{const other=previousHit?.(a,b,t,shot);return prime.findHit(a,b,other?.t??t,shot)||other||null;};
  game.onCampaignPropImpact=(target,options)=>target.prime?prime.impact(target,options):previousImpact?.(target,options);
 }
 const inSilence=()=>done.has('s7-2');
 function primeGate(){return !prime||stage!==primeStageIndex?'locked':primeAdmitted&&prime?.defeated?'exit':primeAdmitted?'locked':primeReady?'entry':'locked';}
 const primeStageIndex=L.INTERACTIONS.findIndex(i=>i.id===PRIME_STAGE);
 function world(){primeLift?.setAccess(primeReady&&stage===primeStageIndex,primeAdmitted&&prime?.defeated);const cols=[...L.buildCollisions([...done]),posteBox()];if(prime)cols.push(...primeArenaObstacles(primeGate()),...primeColliders(),...(primeLift?primeLiftObstacles(primeLift):[]));game.replaceObstacles(cols);h.setObstacles(cols);for(const g of L.GATES)h.setDoor(g.id,done.has(g.after));h.setLine(!done.has('truth'));game.nanoEmitterUnavailable=inSilence();}
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z,game.time,p.y+.3),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function setResonance(on){if(resonance===on)return;resonance=on;h.resonance(on);if(!on){if(game.companionWard?.resonance)game.companionWard=null;game.companionAmplifyUntil=Math.min(game.companionAmplifyUntil||0,game.time);}}
 function fresh(cp,primeState=null){game.reset(characterId);prime?.reset(primeState?.prime);primeReady=!!primeState?.ready||!!prime?.started;primeAdmitted=!!primeState?.admitted&&primeReady;primeOpened=primeAdmitted&&prime?.defeated;primeLift?.reset(primeAdmitted);primeWavePhase=prime?.phase??1;game.configureWeaponAccess({mode:'campaign',level:20});game.enableArmorShield();game.enableProjectedShields();game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;departure=null;localRelay=null;setResonance(false);h.clear();if(primeAdmitted)prime?.enter();world();place(primeAdmitted?PRIME_ENTRY:cp);for(const p of L.SUPPLIES){const y=L.createTraversal().height(p.x,p.z,0,p.y+.3);if(y>=0)game.pickups.push({...p,y,id:game.nextId++,until:Infinity});}}
 const alive=id=>(groups.get(id)||[]).filter(i=>game.enemies.some(e=>e.id===i&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],extra=false){if(groups.has(id)&&!extra)return;const ids=extra?[...(groups.get(id)||[])]:[];game.wave=20;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];const old=game.enemies.length;game.spawnEnemy();const e=game.enemies.at(-1);if(!e||game.enemies.length===old)continue;configureUnit(e,u,20);const floor=game.surfaceHeight(u.x,u.z,game.time,u.y+.3);e.x=u.x;e.z=u.z;e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m20Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);}
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){stage=i;const s=L.STAGES[i];syncChapterRound(20,s.id,game,groups,deploy);game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();setResonance(false);save();}
 function advance(){
  const id=L.STAGES[stage].id;done.add(id);if(id===PRIME_STAGE){prime?.leave();primeReady=false;primeAdmitted=false;}
  const gate=L.GATES.find(p=>p.after===id);if(gate&&!inSilence())h.cue('door',gate);
  if(!L.HOLDS[id]&&!inSilence())h.say(id);
  world();
  if(id==='s7-2'){game.enemies=game.enemies.filter(e=>!e.m20Group);game.companionWard=null;game.companionAmplifyUntil=0;h.quietStart();}
  if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.finish();}
  else setStage(stage+1);
 }
 function begin(it){h.read(it.id);if(L.HOLDS[it.id]){const total=stageCycleSeconds(20,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total,reinforced:false};if(it.id!=='s7-2'&&!inSilence())h.say(it.id);if(!inSilence())h.cue('hold');if(it.id==='truth'||it.id==='s7-2')setResonance(true);}else advance();}
 const api={get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[...reads];},get opened(){return L.GATES.filter(g=>done.has(g.after)).map(g=>g.id);},get pending(){return[];},
 get inSilence(){return inSilence();},
 get farewell(){const elapsed=departure?Math.max(0,game.time-departure.time):0;return {active:!!departure,quiet:inSilence(),elapsed,phase:departure?farewellPhase(elapsed):inSilence()?'hors-ligne':null};},
 get quietRelay(){return localRelay?{id:localRelay.station.id,remaining:Math.max(0,localRelay.until-game.time),total:localRelay.station.delay}:null;},
 get quietIndex(){return quietIndex;},
 get quietTarget(){return api.stageId==='s8-0'?(QUIET_RELAYS[quietIndex+(localRelay?1:0)]||null):null;},get n08(){return null;},get primeArena(){
   if(!prime)return null;
   const p=game.player,state=primeGate(),annex=primeInside(p);
   const target=stage!==primeStageIndex
    ?(api.stageId==='s7-2'&&p.x>124?{x:122,z:-45,y:12}:null)
    :primeAdmitted&&prime.defeated?{...PRIME_EXIT,y:primeLift?.returned?12:LOWER,z:primeLift?.returned?-45:PRIME_EXIT.z}:primeAdmitted?PRIME_POSITION
    :primeReady?(p.elevation<LOWER+2?PRIME_ENTRY:p.x<125?{x:129,z:-45,y:12}:p.x<142?PRIME_APPROACH:PRIME_GUIDE):null;
   const hint=primeAdmitted&&prime.defeated?'Prime vaincu · reprendre le monte-charge':primeReady&&!primeAdmitted?(p.elevation<LOWER+2?'Entrer dans l’arène de Prime':'Monter dans la cabine du sas est et descendre'):null;
   return {state,annex,target,hint,lift:primeLift?.visualState()};
  },get prime(){return prime?.snapshot()??null;},get resonance(){return resonance;},get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
 start({resume=false}={}){done.clear();reads.clear();stage=0;completed=false;quietIndex=0;let primeState=null;if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;primeState={prime:p.prime,ready:p.primeReady,admitted:p.primeAdmitted};for(const id of p.done)done.add(id);for(const id of p.reads||[])if(L.EXPLORATION_LOGS.some(i=>i.log===id))reads.add(id);quietIndex=stage>=L.INTERACTIONS.length-1?QUIET_RELAYS.length:Math.max(0,Math.min(QUIET_RELAYS.length,Math.floor(Number(p.quietIndex)||0)));}}catch{}fresh(L.STAGES[stage].checkpoint,primeState);setStage(stage);if(inSilence())h.quietStart();else if(!done.has('s0-1'))h.say('intro');},
 restoreCheckpoint(){completed=false;fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint,{prime:prime?.save(),ready:primeReady,admitted:primeAdmitted});setStage(Math.min(stage,L.INTERACTIONS.length-1));if(inSilence())h.quietStart();h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
 available(id){return !(id===PRIME_STAGE&&primeReady)&&!completed&&!hold&&!departure&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&alive(id)===0&&(id!=='s8-0'||quietIndex===QUIET_RELAYS.length);},
 refreshPrimeLift(){if(primeLift)world();},
 updatePrimeLift(dt){return primeLift?.tick(dt,game.player)||false;},
 nearInteraction(){const p=game.player;if(departure)return null;
  const liftAction=primeLift?.interaction(p);if(liftAction)return {id:'prime-lift',kind:'prime-lift',label:liftAction,x:p.x,z:p.z,y:p.elevation};
  if(api.stageId==='s8-0'&&quietIndex<QUIET_RELAYS.length){
   const relay=QUIET_RELAYS[quietIndex];
   return !localRelay&&usesStation(p,relay)?{...relay,quietRelay:true}:null;
  }
  return L.objectiveStations().find(i=>!zones.automatic(i)&&api.available(i.id)&&usesStation(p,i))||(()=>{const v=VEILLE_POST;return !completed&&!hold&&done.has(v.after)&&!done.has(v.until)&&Math.abs(p.elevation-v.y)<1.2&&Math.hypot(p.x-v.reach.x,p.z-v.reach.z)<=v.radius&&!game.enemies.some(e=>e.hp>0&&Math.hypot(e.x-v.x,e.z-v.z)<26)?{id:'veille',kind:'veille',x:v.x,z:v.z,y:v.y,radius:v.radius,label:v.label}:null;})()||(!hold&&!completed?L.EXPLORATION_LOGS.find(i=>{const s=L.terminalPosition(i);return !reads.has(i.log)&&Math.abs(p.elevation-L.groundSample(s.x,s.z))<1.5&&Math.hypot(p.x-s.x,p.z-s.z)<2.05;}):null)||null;},
 interact(){if(game.state!=='playing')return null;if(api.stageId!==PRIME_STAGE||!primeReady)zones.enter(game.player,stage,deploy);const it=api.nearInteraction();if(!it)return null;if(it.kind==='prime-lift'){if(!primeLift?.request(game.player))return null;h.cue('door',it);return it;}if(it.kind==='veille'){h.cue('console');return it;}if(it.quietRelay){localRelay={station:it,until:game.time+it.delay};return it;}if(it.log){reads.add(it.log);save();h.notice('ARCHIVE SECONDAIRE RÉCUPÉRÉE');h.read(it.log);return it;}begin(it);return it;},
 update(){if(completed||game.state!=='playing')return;
  if(departure){if(game.time-departure.time>=FAREWELL_DURATION){departure=null;advance();}return;}
  if(localRelay&&game.time>=localRelay.until){quietIndex++;localRelay=null;save();}
  // Consent requires deliberate physical activation, not proximity.
  const objective=L.INTERACTIONS[stage];
  if(objective.id!==PRIME_STAGE||!primeReady)zones.enter(game.player,stage,deploy);
  if(objective.id===PRIME_STAGE&&primeReady&&prime){
   const p=game.player;
   if(!primeAdmitted&&p.z<PRIME_ENTRY.z+.8&&Math.abs(p.x-PRIME_GATE.x)<PRIME_GATE.w/2&&primeInside(p)){
    primeAdmitted=true;prime.enter();world();
   }
   if(primeAdmitted){
    if(prime.phase>primeWavePhase){
     primeWavePhase=prime.phase;
     const reserve=PRIME_RESERVES[prime.phase];
     if(reserve&&alive(PRIME_STAGE)<2)deploy(PRIME_STAGE,[reserve],true);
    }
    prime.update();
    if(prime.defeated){
     game.enemies=game.enemies.filter(e=>e.m20Group!==PRIME_STAGE);
     if(!primeOpened){primeOpened=true;world();h.notice('PRIME VAINCU · MONTE-CHARGE RÉACTIVÉ');}
     // Wait for the player to leave via the actual bulkhead, not a cutscene teleport.
     if(primeLift?.returned&&p.z>SHAFT.z1+.65&&Math.abs(p.elevation-12)<1.2){advance();return;}
    }
   }
  }
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)){begin(objective);return;}

  if(resonance){game.companionAmplifyUntil=Math.max(game.companionAmplifyUntil||0,game.time+.35);if(!game.companionWard||game.companionWard.remaining<=0||game.companionWard.until<game.time+.12){game.companionWard={until:game.time+1.0,remaining:8,resonance:true};}}
  if(hold){const battle=!!L.REINFORCEMENTS[hold.id];
   if(battle&&!hold.reinforced&&game.time>=hold.until-hold.total*.60){hold.reinforced=true;deploy(hold.id,L.REINFORCEMENTS[hold.id].filter(u=>!(prime&&hold.id===PRIME_STAGE&&u.boss)),true);h.notice('RENFORTS ORDRE EN APPROCHE');}
   // La commande reste active en déplacement. Le délai et les renforts restent requis.
   if(game.time>=hold.until&&alive(hold.id)===0&&(!battle||hold.reinforced)){const id=hold.id;hold=null;
    if(id===PRIME_STAGE&&prime){setResonance(false);primeReady=true;primeOpened=false;world();save();h.notice('ARÈNE DE CONFINEMENT · SAS EST OUVERT');return;}
    if(api.stageId==='s7-2'){
     // A bypassed sentry or its last shot must never outlive the authored farewell.
     game.enemies=[];game.bullets=game.bullets.filter(b=>!b.hostile);game.activePortals=[];game.toSpawn=0;
     setResonance(false);departure={time:game.time};h.farewellStart();
    }
    else advance();
   }
  }
  if(game.player.elevation<-48){game.damage(18,null,{kind:'fall'});place(primeAdmitted?PRIME_ENTRY:L.STAGES[stage].checkpoint);h.notice('RETOUR AU POINT DE CONTRÔLE');}
  for(const e of [...game.enemies])if(e.m20Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
 }
 };return api;
}
