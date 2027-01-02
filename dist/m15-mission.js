import {v103ArchitectureCollisions} from './m15-v103-architecture-spec.js';
import {assignAuthoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {m15WorldCollisions} from './m15-environment.js?v=cretes-1-103';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as L from './m15-layout.js?v=103-archive-v2';
import {VEILLE_POST,posteBox} from './m15-veille.js';
import {createNyxEncounter,nyxGeneratorCollisions,restoreNyxCheckpoint,NYX_STAGE} from './m15-nyx.js';
import {NYX_ENTRY,NYX_APPROACH,enteredNyxLab,pastNyxReturn,nyxLabCollision} from './m15-nyx-lab-spec.js';
import {createThermalProgress} from './m15-thermal-pweis.js?v=1';
const noop=()=>{};
export function createM15Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage,campaign=false,thermalEnabled=false}={}){
 const zones=createZoneProgression(15,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,resonance:noop,nyxCue:noop,read:noop,thermal:noop,...hooks};
 const done=new Set(),reads=new Set(),groups=new Map(),thermal=createThermalProgress(thermalEnabled);let stage=0,completed=false,hold=null,serial=15000,resonance=false,worldKey='',nyxReady=false,nyxCleared=false;
 const key=(campaign?'pink-wars-m15-checkpoint-v1-':'pink-wars-preview-m15-checkpoint-v1-')+characterId;
 const save=()=>{try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],reads:[...reads],...(nyx.saved()?{nyx:nyx.saved()}:{}) ,...(nyxReady?{nyxReady:true}:{}),...(nyxCleared?{nyxCleared:true}:{})}));}catch{}};
 const nyx=createNyxEncounter(game,{hero:characterId,notice:h.notice,cue:h.nyxCue,checkpoint:save});
 const sasCollider=nyxLabCollision(false).at(-1),nyxStageIndex=L.INTERACTIONS.findIndex(i=>i.id===NYX_STAGE);
 function doorOpen(){return nyxCleared||(stage===nyxStageIndex&&nyxReady&&!nyx.enemy)||stage>nyxStageIndex;}
 function world(force=false){
  const open=done.has('gate'),geometry=String(open)+':'+v103ArchitectureCollisions().length;
  if(force||worldKey!==geometry){
   worldKey=geometry;const cols=m15WorldCollisions({open:open?[L.ACCESS_DOOR.id]:[]});
   cols.push(...nyxLabCollision(true),...nyxGeneratorCollisions(),sasCollider,posteBox());
   game.replaceObstacles(cols);h.setObstacles(cols);
  }
  // Existing NPCs don't need a new path into the sealed lab. Preserve its static navigation
  // grid and change the single physical/shot collider in place to avoid frame stalls.
  const gateIndex=game.obstacles.indexOf(sasCollider);
  if(doorOpen()&&gateIndex!==-1)game.obstacles.splice(gateIndex,1);
  if(!doorOpen()&&gateIndex===-1)game.obstacles.push(sasCollider);
  h.setDoor(L.ACCESS_DOOR.id,open);h.setLine(!done.has('purge'));
 }
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z,game.time,p.y+.3),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function setResonance(on){if(resonance===on)return;resonance=on;h.resonance(on);if(!on){if(game.companionWard?.resonance)game.companionWard=null;game.companionAmplifyUntil=Math.min(game.companionAmplifyUntil||0,game.time);}}
 function fresh(cp){game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:15});game.enableArmorShield();game.enableProjectedShields();game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;thermal.reset(done);h.thermal(thermal.snapshot());nyxReady=nyxCleared=false;nyx.clear();setResonance(false);h.clear();world(true);place(cp);const height=game.traversal?.height??L.createTraversal().height;for(const p of L.SUPPLIES){const y=height(p.x,p.z,0,p.y+.3);if(y>=0)game.addPickup({...p,y,id:game.nextId++,until:Infinity});}}
 const alive=id=>(groups.get(id)||[]).filter(i=>game.enemies.some(e=>e.id===i&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],extra=false){if(groups.has(id)&&!extra)return;const ids=extra?[...(groups.get(id)||[])]:[];game.wave=15;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];const old=game.enemies.length;game.spawnEnemy();const e=game.enemies.at(-1);if(!e||game.enemies.length===old)continue;configureUnit(e,u,15);const floor=game.surfaceHeight(u.x,u.z,game.time,u.y+.3);e.x=u.x;e.z=u.z;e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m15Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);}
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){stage=i;if(L.STAGES[i]?.id!==NYX_STAGE){nyxReady=nyxCleared=false;}world();const s=L.STAGES[i];syncChapterRound(15,s.id,game,groups,deploy);game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();setResonance(false);save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(!L.HOLDS[id])h.say(id);if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){h.read(it.id);if(L.HOLDS[it.id]){const total=stageCycleSeconds(15,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total,reinforced:false};h.say(it.id);h.cue('hold');if(it.id==='truth')setResonance(true);}else advance();}
 function resumeNyx(saved,ready,cleared){
  if(!(saved||ready||cleared))return;
  hold={id:NYX_STAGE,total:0,until:game.time,reinforced:true};nyxReady=true;nyxCleared=!!cleared;
  if(saved&&!cleared){place(NYX_ENTRY);nyx.spawn(saved);}
  if(cleared)place(NYX_ENTRY);
  world();
 }
 function tickNyxGate(){
  if(!nyxReady){nyxReady=true;world();save();h.notice('SAS OUEST OUVERT · LABORATOIRE DE RÉMANENCE NYX-9');}
  if(!nyxCleared&&!nyx.enemy&&enteredNyxLab(game.player)){nyx.spawn();world();}
  if(nyx.defeated&&!nyxCleared){nyxCleared=true;world();save();}
  if(nyxCleared&&pastNyxReturn(game.player)){nyx.clear();return true;}
  return false;
 }
 const api={get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[...reads];},get opened(){return done.has('gate')?[L.ACCESS_DOOR.id]:[];},get pending(){return[];},get n08(){return null;},get nyx(){return nyx.state();},get nyxGate(){const active=L.STAGES[stage].id===NYX_STAGE;return {active,ready:active&&nyxReady,cleared:active&&nyxCleared,open:doorOpen()};},get resonance(){return resonance;},get thermal(){return thermal.snapshot();},get hold(){return thermal.hold()??(hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null);},finishTruth(){if(hold?.id!=='truth'||L.STAGES[stage].id!=='truth'||alive('truth')!==0)return false;hold=null;advance();return true;},groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
 start({resume=false}={}){let savedNyx=null,savedReady=false,savedCleared=false;done.clear();reads.clear();stage=0;completed=false;if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;if(L.STAGES[stage].id===NYX_STAGE){savedNyx=restoreNyxCheckpoint(p.nyx);savedReady=p.nyxReady===true;savedCleared=p.nyxCleared===true;}for(const id of p.done)done.add(id);for(const id of p.reads||[])if(L.EXPLORATION_LOGS.some(i=>i.log===id))reads.add(id);}}catch{}fresh(L.STAGES[stage].checkpoint);resumeNyx(savedNyx,savedReady,savedCleared);setStage(stage);
  // A return to a later checkpoint keeps the local objective, not the arrival briefing.
  if(stage===0)h.say('intro');
 },
 restoreCheckpoint(){const saved=L.STAGES[stage].id===NYX_STAGE?nyx.saved():null;const ready=nyxReady,cleared=nyxCleared;completed=false;fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint);resumeNyx(saved,ready,cleared);setStage(Math.min(stage,L.INTERACTIONS.length-1));h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
 available(id){return !completed&&!hold&&!thermal.active&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&alive(id)===0;},
 nearInteraction(){const p=game.player;return nyx.near(p)||thermal.action(L.INTERACTIONS.find(i=>!zones.automatic(i)&&api.available(i.id)&&Math.abs(p.elevation-i.y)<1.2&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius))||(()=>{const v=VEILLE_POST;return !completed&&!hold&&done.has(v.after)&&Math.abs(p.elevation-v.y)<1.2&&Math.hypot(p.x-v.reach.x,p.z-v.reach.z)<=v.radius&&!game.enemies.some(e=>e.hp>0&&Math.hypot(e.x-v.x,e.z-v.z)<26)?{id:'veille',kind:'veille',x:v.x,z:v.z,y:v.y,radius:v.radius,label:v.label}:null;})()||(!hold&&!completed?L.EXPLORATION_LOGS.find(i=>!reads.has(i.log)&&Math.abs(p.elevation-L.groundSample(i.x,i.z))<1.5&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius):null)||null;},
 interact(){if(game.state!=='playing')return null;if(!nyxReady&&!nyx.enemy)zones.enter(game.player,stage,deploy);const it=api.nearInteraction();if(!it)return null;if(it.kind==='veille'){h.cue('console');return it;}if(nyx.isolate(it.id))return it;if(it.kind==='pweis-thermal'){const msg=thermal.start(it,game.time);if(msg){h.cue('hold');h.notice(msg);}h.thermal(thermal.snapshot());return it;}if(it.log){reads.add(it.log);save();h.notice('ARCHIVE SECONDAIRE RÉCUPÉRÉE');h.read(it.log);return it;}begin(it);return it;},
 update(dt=0){if(completed||game.state!=='playing')return;
  if(!nyxReady&&!nyx.enemy)zones.enter(game.player,stage,deploy);
  nyx.tick(dt);
  const objective=L.INTERACTIONS[stage];
  const thermalEvent=thermal.tick(game.time,game.player,objective);h.thermal(thermal.snapshot());if(thermalEvent){h.notice(thermalEvent.notice);if(thermalEvent.complete)begin(objective);return;}
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)){begin(objective);return;}

  if(thermal.active)return;
  if(resonance){game.companionAmplifyUntil=Math.max(game.companionAmplifyUntil||0,game.time+.35);if(!game.companionWard||game.companionWard.remaining<=0||game.companionWard.until<game.time+.12){game.companionWard={until:game.time+1.0,remaining:8,resonance:true};}}
  if(hold){const battle=!!L.REINFORCEMENTS[hold.id];
   if(battle&&!hold.reinforced&&game.time>=hold.until-hold.total*.60){hold.reinforced=true;deploy(hold.id,L.REINFORCEMENTS[hold.id],true);h.notice('RENFORTS ORDRE EN APPROCHE');}
   // La commande reste active en déplacement. Le délai et les renforts restent requis.
   if(game.time>=hold.until&&alive(hold.id)===0&&(!battle||hold.reinforced)){
    if(hold.id===NYX_STAGE&&!tickNyxGate()){if(game.player.elevation<-48)place(nyx.enemy||nyxCleared?NYX_ENTRY:NYX_APPROACH);return;}
    hold=null;advance();
   }
  }
  if(game.player.elevation<-48){game.damage(18,null,{kind:'fall'});place(nyx.enemy||nyxCleared?NYX_ENTRY:L.STAGES[stage].checkpoint);h.notice('RETOUR AU POINT DE CONTRÔLE');}
  for(const e of [...game.enemies])if(e.m15Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
 }
 };return api;
}
