import {assignAuthoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {usesStation} from './m16-objectives.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as L from './m17-layout.js?v=shared-navigation-v76';
import {VEILLE_POST,posteBox} from './m17-veille.js';
import {createReliefProgress,normalizeReliefCheckpoint} from './m17-relief-local.js?v=checkpoint-v2';
const noop=()=>{};
export function isM17Campaign(search='',storage=null){
 const q=new URLSearchParams(search);let replay=false;try{replay=storage?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','debug','aerial','preview','rehearsal'].some(k=>q.has(k));
}
export const m17CheckpointKey=(hero,campaign)=>(campaign?'pink-wars-m17-checkpoint-v1-':'pink-wars-preview-m17-checkpoint-v1-')+hero;
export function readM17Checkpoint(storage,{characterId='ghju',campaign=true}={}){
 try{
  const p=JSON.parse(storage?.getItem(m17CheckpointKey(characterId,campaign))||'null');
  if(p?.version!==1||!Number.isInteger(p.stage)||p.stage<0||p.stage>=L.INTERACTIONS.length||!Array.isArray(p.done)||p.done.length!==p.stage||!p.done.every((id,i)=>id===L.INTERACTIONS[i].id))return null;
  return {version:1,stage:p.stage,done:[...p.done],reads:(Array.isArray(p.reads)?p.reads:[]).filter(id=>L.EXPLORATION_LOGS.some(i=>i.log===id)),...(p.pweis&&typeof p.pweis==='object'?{pweis:normalizeReliefCheckpoint(new Set(p.done),p.pweis)}:{})};
 }catch{return null;}
}
export function m17BootCheckpoint(storage,{characterId='ghju',campaign=true,resume=true,inspection=false}={}){
 const p=resume&&!inspection?readM17Checkpoint(storage,{characterId,campaign}):null;
 return p?L.STAGES[p.stage].checkpoint:L.START;
}
export function createM17Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage,campaign=false,pweisEnabled=false}={}){
 const zones=createZoneProgression(17,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,resonance:noop,read:noop,pweis:noop,...hooks};
 const done=new Set(),reads=new Set(),groups=new Map(),local=createReliefProgress(pweisEnabled);let stage=0,completed=false,hold=null,serial=17000,resonance=false,saveEnabled=true,settledRelief;
 const key=m17CheckpointKey(characterId,campaign);
 const save=()=>{
  settledRelief=local.checkpoint()??settledRelief;
  if(!saveEnabled||completed)return;
  try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],reads:[...reads],...(settledRelief?{pweis:normalizeReliefCheckpoint(done,settledRelief)}:{})}));}catch{}
 };
 function world(){const cols=[...L.buildCollisions(),posteBox(),local.barrierBox(),local.kitBox()].filter(Boolean);game.replaceObstacles(cols);h.setObstacles(cols);h.setLine(!done.has('truth'));}
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z,game.time,p.y+.3),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function setResonance(on){if(resonance===on)return;resonance=on;h.resonance(on);if(!on){if(game.companionWard?.resonance)game.companionWard=null;game.companionAmplifyUntil=Math.min(game.companionAmplifyUntil||0,game.time);}}
 function fresh(cp){game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:17});game.enableArmorShield();game.enableProjectedShields();game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;local.reset(done,settledRelief);h.pweis(local.snapshot(L.STAGES[stage].id));setResonance(false);h.clear();world();place(cp);for(const p of L.SUPPLIES){const y=L.createTraversal().height(p.x,p.z,0,p.y+.3);if(y>=0)game.addPickup({...p,y,id:game.nextId++,until:Infinity});}}
 const alive=id=>(groups.get(id)||[]).filter(i=>game.enemies.some(e=>e.id===i&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],extra=false){if(groups.has(id)&&!extra)return;const ids=extra?[...(groups.get(id)||[])]:[];game.wave=17;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];const old=game.enemies.length;game.spawnEnemy();const e=game.enemies.at(-1);if(!e||game.enemies.length===old)continue;configureUnit(e,u,17);const floor=game.surfaceHeight(u.x,u.z,game.time,u.y+.3);e.x=u.x;e.z=u.z;e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m17Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);}
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){stage=i;const s=L.STAGES[i];syncChapterRound(17,s.id,game,groups,deploy);game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();setResonance(false);save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(!L.HOLDS[id])h.say(id);world();if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{if(saveEnabled)storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){h.read(it.id);if(L.HOLDS[it.id]){const total=stageCycleSeconds(17,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total,reinforced:false};h.say(it.id);h.cue('hold');if(it.id==='truth')setResonance(true);}else advance();}
 const api={get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[...reads];},get opened(){return[];},get pending(){return[];},get n08(){return null;},get resonance(){return resonance;},get pweis(){return local.snapshot(L.STAGES[stage].id);},get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
 start({resume=false,deferSave=false}={}){saveEnabled=!deferSave;settledRelief=undefined;done.clear();reads.clear();stage=0;completed=false;if(resume){const p=readM17Checkpoint(storage,{characterId,campaign});if(p){stage=p.stage;settledRelief=p.pweis;for(const id of p.done)done.add(id);for(const id of p.reads)reads.add(id);}}fresh(L.STAGES[stage].checkpoint);setStage(stage);
  // A return to a later checkpoint keeps the local objective, not the arrival briefing.
  if(stage===0)h.say('intro');
 },
 activateCheckpoint(){saveEnabled=true;save();},
 restoreCheckpoint(){completed=false;fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint);setStage(Math.min(stage,L.INTERACTIONS.length-1));h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
 available(id){return !completed&&!hold&&!local.active&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&alive(id)===0;},
 nearInteraction(){const p=game.player,id=L.STAGES[stage].id;if(local.active)return null;const extra=local.custom(p,id,api.available(id));if(extra)return extra;if(id==='s0-1'&&local.released)return null;return local.action(L.objectiveStations().find(i=>!zones.automatic(i)&&api.available(i.id)&&usesStation(p,i)))||(()=>{const v=VEILLE_POST;return !completed&&!hold&&done.has(v.after)&&Math.abs(p.elevation-v.y)<1.2&&Math.hypot(p.x-v.reach.x,p.z-v.reach.z)<=v.radius&&!game.enemies.some(e=>e.hp>0&&Math.hypot(e.x-v.x,e.z-v.z)<26)?{id:'veille',kind:'veille',x:v.x,z:v.z,y:v.y,radius:v.radius,label:v.label}:null;})()||(!hold&&!completed?L.EXPLORATION_LOGS.find(i=>{const s=L.terminalPosition(i);return !reads.has(i.log)&&Math.abs(p.elevation-L.groundSample(s.x,s.z))<1.5&&Math.hypot(p.x-s.x,p.z-s.z)<2.05;}):null)||null;},
 interact(){if(game.state!=='playing')return null;zones.enter(game.player,stage,deploy);const it=api.nearInteraction();if(!it)return null;if(it.kind==='veille'){h.cue('console');return it;}if(it.log){reads.add(it.log);save();h.notice('ARCHIVE SECONDAIRE RÉCUPÉRÉE');h.read(it.log);return it;}if(it.kind==='pweis-release'&&local.release()){save();h.notice('FREIN LIBÉRÉ · REJOIGNEZ LA POIGNÉE DU BARRAGE');h.pweis(local.snapshot(L.STAGES[stage].id));return it;}if(it.kind==='pweis-push'&&local.grab(game.player)){h.notice('POUSSEZ LE BARRAGE EN MARCHANT SUR LE CÔTÉ GAUCHE');return it;}if(it.kind==='pweis-aid'&&local.take()){h.notice('SECOURS RÉCUPÉRÉS · À REMETTRE À L’ABRI CIVIL');advance();return it;}if(it.kind==='pweis-deliver'&&local.deliver()){save();h.notice('SECOURS DÉPOSÉS · SÉCURISEZ LES CIVILS');h.pweis(local.snapshot(L.STAGES[stage].id));begin(it);return it;}begin(it);return it;},
 update(){if(completed||game.state!=='playing')return;
  zones.enter(game.player,stage,deploy);
  const objective=L.INTERACTIONS[stage];
  const moving=local.active,ev=local.tick(game.player);if(moving){const bar=game.obstacles.find(c=>c.id==='pweis-relief-barrier');if(bar)bar.x=local.barrierBox().x;}h.pweis(local.snapshot(objective?.id));if(ev?.paused){save();h.notice('BARRAGE EN PAUSE · REPRENEZ LA POIGNÉE');return;}if(ev?.complete){save();h.notice('BARRAGE GARÉ · PASSAGE DÉGAGÉ');begin(objective);return;}if(local.active)return;
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)&&!(objective.id==='s3-1'&&local.awaitingAid)){begin(objective);return;}

  if(resonance){game.companionAmplifyUntil=Math.max(game.companionAmplifyUntil||0,game.time+.35);if(!game.companionWard||game.companionWard.remaining<=0||game.companionWard.until<game.time+.12){game.companionWard={until:game.time+1.0,remaining:8,resonance:true};}}
  if(hold){const battle=!!L.REINFORCEMENTS[hold.id];
   if(battle&&!hold.reinforced&&game.time>=hold.until-hold.total*.60){hold.reinforced=true;deploy(hold.id,L.REINFORCEMENTS[hold.id],true);h.notice('RENFORTS ORDRE EN APPROCHE');}
   // La commande reste active en déplacement. Le délai et les renforts restent requis.
   if(game.time>=hold.until&&alive(hold.id)===0&&(!battle||hold.reinforced)){const id=hold.id;hold=null;if(id==='s1-1'&&local.finishResources()){save();h.notice('RESSOURCES PRÊTES · PRENEZ LA CAISSE');h.pweis(local.snapshot(id));}else advance();}
  }
  if(game.player.elevation<-48){game.damage(18,null,{kind:'fall'});place(L.STAGES[stage].checkpoint);h.notice('RETOUR AU POINT DE CONTRÔLE');}
  for(const e of [...game.enemies])if(e.m17Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
 }
 };return api;
}
