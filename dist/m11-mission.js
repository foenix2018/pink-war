import {FLOOR_ALERTS,createFloorAlert} from './campaign-floor-alert.js?v=infiltration-1';
import {assignAuthoredRound,authoredRound} from './authored-patrol.js';
import {syncChapterRound} from './campaign-local-patrols.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js?v=zone-anchor200';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as L from './m11-layout.js?v=209';
import {createLocalScan} from './m11-scan-pweis.js?v=1';
const SCAN_ROUND='sonde-vigie-s19';
const noop=()=>{};
const DARK_ROUND='ronde-vigie-hors-tension';
const darkRoute=authoredRound([[-45.45,-2.31],[-49.05,-2.31]],16);
const darkPatrol=[{form:'seer',x:darkRoute.points[0][0],z:darkRoute.points[0][1],patrolRoute:darkRoute}];
export function createM11Mission({game,characterId='ghju',hooks={},storage=globalThis.localStorage}={}){
 const zones=createZoneProgression(11,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,floorSensor:noop,...hooks};
 const consoleAlert=createFloorAlert(FLOOR_ALERTS[11],signal=>{
  h.floorSensor(signal);if(signal){h.cue('alarm');h.notice('CAPTEUR DE LA VIGIE · RENFORTS EN APPROCHE');}
 });
 const done=new Set(),groups=new Map();let stage=0,completed=false,hold=null,serial=10000;
 const scan=createLocalScan(game,()=>{h.cue('alarm');h.notice('S-19 · BALAYAGE DÉTECTÉ — METTEZ-VOUS À COUVERT');deploySurveillance();});
 const scanProbe=()=>game.enemies.find(e=>(groups.get(SCAN_ROUND)||[]).includes(e.id)&&e.hp>0);
 const surveillanceCombatClear=()=>groups.has('surveillance')&&alive('surveillance')===0&&alive(SCAN_ROUND)===0;
 const surveillanceQuiet=()=>zones.active()&&scan.quiet();
 const deploySurveillance=()=>{const units=L.ENCOUNTERS.surveillance||[];if(!groups.has(SCAN_ROUND))deploy(SCAN_ROUND,units.filter(u=>u.form==='probe'));deploy('surveillance',units.filter(u=>u.form!=='probe'));};
 const key='pink-wars-m11-checkpoint-v1-'+characterId;
 function save(){try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done]}));}catch{}}
 let collisionState=null;
 function world(force=false){
  const opened=new Set([...done].flatMap(id=>L.OPEN_FOR[id]||[]));
  const state=[...opened].sort().join('|');
  if(force||collisionState!==state){
   const cols=L.buildCollisions({open:[...opened]});
   game.replaceObstacles(cols);h.setObstacles(cols);collisionState=state;
  }
  for(const id of ['security',...L.DOORS.map(d=>d.id)])h.setDoor(id,opened.has(id));
  h.setLine(!done.has('vannes'));
 }
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function fresh(cp){
  game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:11});game.enableArmorShield();game.enableProjectedShields();
  game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);
  game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();consoleAlert.reset();scan.reset();hold=null;h.clear();world(true);place(cp);
  const height=game.traversal?.height??L.createTraversal().height;
  for(const p of L.SUPPLIES){const y=height(p.x,p.z);if(y>=0)game.pickups.push({...p,y,id:game.nextId++,until:Infinity});}
 }
 const alive=id=>(groups.get(id)||[]).filter(id=>game.enemies.some(e=>e.id===id&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[]){
  if(groups.has(id))return;const ids=[];game.wave=11;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){
   game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.spawnEnemy();const e=game.enemies.at(-1);if(!e)continue;
   configureUnit(e,u,11);const floor=game.surfaceHeight(u.x,u.z);e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m11Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}
   // The posted patrol is already in the building: no portal inside the dark room.
   if(id===DARK_ROUND||id===SCAN_ROUND){e.arrivalPending=false;e.arrivalVisible=true;}
   ids.push(e.id);
  }
  game.toSpawn=0;groups.set(id,ids);
 }
 function zoneArrival(id){if(id==='surveillance'){deploy(SCAN_ROUND,(L.ENCOUNTERS.surveillance||[]).filter(u=>u.form==='probe'));h.notice('S-19 · OBSERVEZ LE BALAYAGE ROUGE — LE COMBAT RESTE POSSIBLE');}else deploy(id);}
 function setStage(i){stage=i;const s=L.STAGES[i];syncChapterRound(11,s.id,game,groups,deploy);
  if(s.id!=='surveillance')scan.reset();
  if(s.id==='surveillance'||s.id==='barrage'&&done.has('surveillance'))deploy(DARK_ROUND,darkPatrol);
  else if(groups.has(DARK_ROUND)){const ids=new Set(groups.get(DARK_ROUND));game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete(DARK_ROUND);}
 game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(!L.HOLDS[id])h.say(id);if(id==='surveillance')h.notice('SURVEILLANCE COUPÉE · BALISE DU BARRAGE AU VERT');if(L.OPEN_FOR[id])h.cue('door');world();if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){if(it.id==='surveillance'&&!surveillanceCombatClear()){hold={id:it.id,total:3,until:game.time+3,local:true};h.cue('hold');h.notice('COUPURE DU RÉSEAU · RESTEZ AU PUPITRE');return;}if(L.HOLDS[it.id]){const total=stageCycleSeconds(11,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total};h.say(it.id);h.cue('hold');}else advance();}
 const api={
  get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get hasPowerCut(){return done.has('surveillance');},get done(){return[...done];},get reads(){return[];},get opened(){return [...done].flatMap(id=>L.OPEN_FOR[id]||[]);},get pending(){return consoleAlert.pending?['surveillance']:[];},get floorSensor(){return consoleAlert.id;},get n08(){return null;},get scan(){return stage===2?scan.snapshot():null;},
  get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},
  groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
  start({resume=false}={}){
   done.clear();stage=0;completed=false;
   if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;for(const id of p.done)done.add(id);}}catch{}
   fresh(L.STAGES[stage].checkpoint);setStage(stage);if(stage===0)h.say('intro');
  },
  restoreCheckpoint(){completed=false;fresh(L.STAGES[Math.min(stage,L.INTERACTIONS.length-1)].checkpoint);setStage(Math.min(stage,L.INTERACTIONS.length-1));h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
  available(id){return !completed&&!hold&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&(id==='surveillance'?(surveillanceCombatClear()||surveillanceQuiet()):alive(id)===0);},
  nearInteraction(){const p=game.player;return L.INTERACTIONS.find(i=>!zones.automatic(i)&&api.available(i.id)&&Math.abs(p.elevation-i.y)<1.2&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius)||null;},
  interact(){if(game.state!=='playing')return null;zones.enter(game.player,stage,zoneArrival);const it=api.nearInteraction();if(!it)return null;begin(it);return it;},
  update(){
   if(completed||game.state!=='playing')return;
  zones.enter(game.player,stage,zoneArrival);
  const objective=L.INTERACTIONS[stage];
  if(objective?.id==='surveillance')scan.update(scanProbe());
  consoleAlert.update(objective?.id,game.player,game.time,deploySurveillance);
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)){begin(objective);return;}

   // La portée ne sert qu’à déclencher la commande, pas à entretenir la liaison.
   if(hold?.local){const p=game.player,it=L.INTERACTIONS[stage];if(Math.abs(p.elevation-it.y)>1.2||Math.hypot(p.x-it.x,p.z-it.z)>it.radius+.24||!scan.quiet()){hold=null;h.notice('LIAISON INTERROMPUE · ABRITEZ-VOUS PUIS RÉESSAYEZ');}}
   if(hold&&game.time>=hold.until){hold=null;advance();}
   if(game.player.elevation<-48){game.damage(18);place(L.STAGES[stage].checkpoint);h.notice('QUAI · RETOUR AU POINT DE CONTRÔLE');}
   // A machine falling into the ravine cannot make the current objective impossible.
   for(const e of [...game.enemies])if(e.m11Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
  }
 };return api;
}
