import {assignAuthoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as L from './m12-layout.js?v=refuge-shell-1';
const noop=()=>{};
export function createM12Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage}={}){
 const zones=createZoneProgression(12,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,resonance:noop,...hooks};
 const done=new Set(),groups=new Map();let stage=0,completed=false,hold=null,serial=12000,resonance=false;
 const key='pink-wars-m12-checkpoint-v1-'+characterId;
 const save=()=>{try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done]}));}catch{}};
 function world(){const cols=L.buildCollisions();game.replaceObstacles(cols);h.setObstacles(cols);h.setLine(!done.has('gen-c'));}
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z,game.time,p.y+.3),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function setResonance(on){if(resonance===on)return;resonance=on;h.resonance(on);if(!on){if(game.companionWard?.resonance)game.companionWard=null;game.companionAmplifyUntil=Math.min(game.companionAmplifyUntil||0,game.time);}}
 function fresh(cp){game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:12});game.enableArmorShield();game.enableProjectedShields();game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;setResonance(false);h.clear();world();place(cp);for(const p of L.SUPPLIES){const y=L.createTraversal().height(p.x,p.z,0,p.y+.3);if(y>=0)game.pickups.push({...p,y,id:game.nextId++,until:Infinity});}}
 const alive=id=>(groups.get(id)||[]).filter(i=>game.enemies.some(e=>e.id===i&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],extra=false){if(groups.has(id)&&!extra)return;const ids=extra?[...(groups.get(id)||[])]:[];game.wave=12;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];const old=game.enemies.length;game.spawnEnemy();const e=game.enemies.at(-1);if(!e||game.enemies.length===old)continue;configureUnit(e,u,12);const floor=game.surfaceHeight(u.x,u.z);e.x=u.x;e.z=u.z;e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m12Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);}
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){stage=i;const s=L.STAGES[i];syncChapterRound(12,s.id,game,groups,deploy);game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();setResonance(s.id==='assaut'||s.id==='resonance'&&!!hold);save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(id==='assaut')h.say('memory');else if(!L.HOLDS[id])h.say(id);world();if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){if(L.HOLDS[it.id]){const total=stageCycleSeconds(12,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total,reinforced:false};h.say(it.id);h.cue('hold');if(it.id==='resonance')setResonance(true);}else advance();}
 const api={get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[];},get opened(){return[];},get pending(){return[];},get n08(){return null;},get resonance(){return resonance;},get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
 start({resume=false}={}){done.clear();stage=0;completed=false;if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;for(const id of p.done)done.add(id);}}catch{}fresh(L.STAGES[stage].checkpoint);setStage(stage);if(stage===0)h.say('intro');},
 restoreCheckpoint(){completed=false;fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint);setStage(Math.min(stage,L.INTERACTIONS.length-1));h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
 available(id){return !completed&&!hold&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&alive(id)===0;},
 nearInteraction(){const p=game.player;return L.INTERACTIONS.find(i=>!zones.automatic(i)&&api.available(i.id)&&Math.abs(p.elevation-i.y)<1.2&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius)||null;},
 interact(){if(game.state!=='playing')return null;zones.enter(game.player,stage,deploy);const it=api.nearInteraction();if(!it)return null;begin(it);return it;},
 update(){if(completed||game.state!=='playing')return;
  zones.enter(game.player,stage,deploy);
  const objective=L.INTERACTIONS[stage];
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)){begin(objective);return;}

  if(resonance){game.companionAmplifyUntil=Math.max(game.companionAmplifyUntil||0,game.time+.35);if(!game.companionWard||game.companionWard.remaining<=0||game.companionWard.until<game.time+.12){game.companionWard={until:game.time+1.0,remaining:8,resonance:true};}}
  if(hold){const battle=hold.id==='assaut'||hold.id==='breche';
   if(battle&&!hold.reinforced){hold.reinforced=true;const units=hold.id==='assaut'?[{form:'brute',x:48,z:-41},{form:'stalker',x:35,z:-36},{form:'probe',x:48,z:-36}]:[{form:'stalker',x:-93,z:-22},{form:'synth',x:-87,z:-27}];deploy(hold.id,units,true);h.notice('RENFORTS ORDRE EN APPROCHE');}
   // La commande reste active en déplacement. Le délai et les renforts restent requis.
   if(game.time>=hold.until&&alive(hold.id)===0){hold=null;advance();}
  }
  if(game.player.elevation<-48){game.damage(18,null,{kind:'fall'});place(L.STAGES[stage].checkpoint);h.notice('RETOUR AU POINT DE CONTRÔLE');}
  for(const e of [...game.enemies])if(e.m12Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
 }
 };return api;
}
