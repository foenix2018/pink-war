import {assignAuthoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {usesStation} from './m16-objectives.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as originalLayout from './m18-layout.js';
import {createLocalDefenseIsolation,SOURCE_STAND,RELAY_STAND} from './m18-pweis-local.js?v=1';
const noop=()=>{};
export function createM18Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage,campaign=false,layout=originalLayout,checkpointNamespace=null,syncRound=syncChapterRound,localIsolation=false}={}){
 const L=layout;
 const zones=createZoneProgression(18,L),local=createLocalDefenseIsolation(localIsolation&&L.LEVEL_ID==='m18bis-helix');
 const automatic=it=>!(local.enabled&&it?.id==='wave-b')&&zones.automatic(it);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,resonance:noop,pweis:noop,...hooks};
 const done=new Set(),reads=new Set(),groups=new Map();let stage=0,completed=false,hold=null,serial=18000,resonance=false;
 const key=(checkpointNamespace??(campaign?'pink-wars-m18-checkpoint-v1-':'pink-wars-preview-m18-checkpoint-v1-'))+characterId;
 // A completed calibration is an authored substep, not a partially elapsed
 // timer. Keep it only at its source checkpoint and never persist insertion
 // or defense-wave progress before the actual objective is validated.
 const moduleCalibrated=()=>local.enabled&&L.STAGES[stage]?.id==='s5-1'&&local.snapshot().state==='ready';
 const save=()=>{try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],reads:[...reads],...(moduleCalibrated()?{moduleReady:true}:{})}));}catch{}};
 let lastSeal=null,lastWorld=null,lastCols=null;
 // Only the canonical 18bis map has the documented single change (core seal).
 // Other layouts keep their original update semantics.
 function world(force=false){const seal=done.has('s8-0');
  if(force||L.LEVEL_ID!=='m18bis-helix'||lastSeal!==seal||lastWorld!==game.obstacles){
   lastCols=L.buildCollisions({done});game.replaceObstacles(lastCols);
   lastSeal=seal;lastWorld=game.obstacles;
  }
  h.setObstacles(lastCols,{done});h.setLine(!done.has('truth'));
 }
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z,game.time,p.y+.3),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function setResonance(on){if(resonance===on)return;resonance=on;h.resonance(on);if(!on){if(game.companionWard?.resonance)game.companionWard=null;game.companionAmplifyUntil=Math.min(game.companionAmplifyUntil||0,game.time);}}
 function fresh(cp,{moduleReady=false}={}){game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:18});game.enableArmorShield();game.enableProjectedShields();game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;local.reset(done);if(moduleReady&&local.enabled&&L.STAGES[stage]?.id==='s5-1')local.prepare();h.pweis(local.snapshot());setResonance(false);h.clear();world(true);place(cp);for(const p of L.SUPPLIES){const y=L.createTraversal().height(p.x,p.z,0,p.y+.3);if(y>=0)game.addPickup({...p,y,id:game.nextId++,until:Infinity});}}
 const alive=id=>(groups.get(id)||[]).filter(i=>game.enemies.some(e=>e.id===i&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],extra=false){if(groups.has(id)&&!extra)return;const ids=extra?[...(groups.get(id)||[])]:[];game.wave=18;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];const old=game.enemies.length;game.spawnEnemy();const e=game.enemies.at(-1);if(!e||game.enemies.length===old)continue;configureUnit(e,u,18);const floor=game.surfaceHeight(u.x,u.z,game.time,u.y+.3);e.x=u.x;e.z=u.z;e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m18Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);}
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){stage=i;const s=L.STAGES[i];syncRound(18,s.id,game,groups,deploy);game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();setResonance(false);save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(!L.HOLDS[id])h.say(id);world();if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){if(local.enabled&&it.id==='wave-b'){if(!local.insert(game.player,game.time))return;h.pweis(local.snapshot());h.notice('ISOLEMENT LOCAL DES DÉFENSES · SERVICES CIVILS MAINTENUS');}if(L.HOLDS[it.id]){const total=stageCycleSeconds(18,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total,reinforced:false};h.say(it.id);h.cue('hold');if(it.id==='truth')setResonance(true);}else advance();}
 const api={get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[...reads];},get opened(){return[];},get pending(){return[];},get n08(){return null;},get resonance(){return resonance;},get localIsolation(){return local.snapshot();},get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
 start({resume=false}={}){done.clear();reads.clear();stage=0;completed=false;let moduleReady=false;if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;moduleReady=p.moduleReady===true&&L.STAGES[stage]?.id==='s5-1';for(const id of p.done)done.add(id);for(const id of p.reads||[])if(L.EXPLORATION_LOGS.some(i=>i.log===id))reads.add(id);}}catch{}fresh(L.STAGES[stage].checkpoint,{moduleReady});setStage(stage);
  // A return to a later checkpoint keeps the local objective, not the arrival briefing.
  if(stage===0)h.say('intro');
 },
 restoreCheckpoint(){completed=false;const moduleReady=moduleCalibrated();fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint,{moduleReady});setStage(Math.min(stage,L.INTERACTIONS.length-1));h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
 available(id){return !completed&&!hold&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&alive(id)===0&&(!local.enabled||(id==='s5-1'?local.snapshot().state!=='ready':id==='wave-b'?local.canInsert(game.player):true));},
 nearInteraction(){const p=game.player;if(local.enabled&&!completed&&!hold){if(api.stageId==='s5-1'&&local.canTake(p))return {id:'pweis-module-take',...SOURCE_STAND,label:'Récupérer le module de sécurité PINK'};if(api.stageId==='wave-b'&&api.available('wave-b'))return {id:'wave-b',...RELAY_STAND,label:'Insérer le module · isoler la chaîne locale'};}return L.objectiveStations().find(i=>!automatic(i)&&api.available(i.id)&&usesStation(p,i))||(!hold&&!completed?L.EXPLORATION_LOGS.find(i=>{const s=L.terminalPosition(i);return !reads.has(i.log)&&Math.abs(p.elevation-L.groundSample(s.x,s.z))<1.5&&Math.hypot(p.x-s.x,p.z-s.z)<2.05;}):null)||null;},
 interact(){if(game.state!=='playing')return null;zones.enter(game.player,stage,deploy);const it=api.nearInteraction();if(!it)return null;if(it.id==='pweis-module-take'){if(local.take(game.player)){h.pweis(local.snapshot());h.notice('MODULE RÉCUPÉRÉ · COMPATIBLE CIRCUIT LOCAL HELIX');advance();}return it;}if(it.log){reads.add(it.log);save();h.notice('ARCHIVE SECONDAIRE RÉCUPÉRÉE');return it;}begin(it);return it;},
 update(){if(completed||game.state!=='playing')return;
  zones.enter(game.player,stage,deploy);
  const objective=L.INTERACTIONS[stage];
  if(zones.active()&&automatic(objective)&&api.available(objective.id)){begin(objective);return;}

  if(resonance){game.companionAmplifyUntil=Math.max(game.companionAmplifyUntil||0,game.time+.35);if(!game.companionWard||game.companionWard.remaining<=0||game.companionWard.until<game.time+.12){game.companionWard={until:game.time+1.0,remaining:8,resonance:true};}}
  if(local.enabled&&hold?.id==='wave-b'){const result=local.tick(game.player,game.time);h.pweis(local.snapshot());if(result==='interrupted'){hold=null;h.notice('MODULE RETIRÉ · LIAISON INTERROMPUE, RÉESSAYEZ');return;}if(result==='complete')h.notice('3/3 RELAIS LOCAUX ISOLÉS · CIVIL MAINTENU');}
  if(hold){const battle=!!L.REINFORCEMENTS[hold.id];
   if(battle&&!hold.reinforced&&game.time>=hold.until-hold.total*.60){hold.reinforced=true;deploy(hold.id,L.REINFORCEMENTS[hold.id],true);h.notice('RENFORTS ORDRE EN APPROCHE');}
   // La commande reste active en déplacement. Le délai et les renforts restent requis.
   if(game.time>=hold.until&&alive(hold.id)===0&&(!battle||hold.reinforced)){const id=hold.id;hold=null;if(local.enabled&&id==='s5-1'){local.prepare();save();h.pweis(local.snapshot());h.notice('CALIBRATION VALIDÉE · RÉCUPÉREZ LE MODULE SUR LE PUPITRE');return;}advance();}
  }
  if(game.player.elevation<-48){game.damage(18,null,{kind:'fall'});place(L.STAGES[stage].checkpoint);h.notice('RETOUR AU POINT DE CONTRÔLE');}
  for(const e of [...game.enemies])if(e.m18Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
 }
 };return api;
}
