import {assignAuthoredRound} from './authored-patrol.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import * as L from './m09-layout.js?v=m09-botanique-v1-pweis1-n9verrieres1-bassins1';
import {GARDEN_REUNION,REUNION_IMPACT,REUNION_DURATION,REUNION_RETURN,SPHERE_EXCHANGE_DURATION} from './m09-reunion-rules.js';
const noop=()=>{};
const m09Storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export function isM09Campaign(search='',storage=m09Storage()){
 const q=new URLSearchParams(search);let replay=false;try{replay=storage?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','debug','aerial','preview','rehearsal'].some(k=>q.has(k));
}
export function createM09Mission({game,characterId='ghju',hooks={},storage=m09Storage(),campaign=true,baseCollisions=L.buildCollisions()}={}){
 const zones=createZoneProgression(9,L);
 const h={setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,reunion:noop,canReunite:()=>true,...hooks};
 const done=new Set(),groups=new Map();let stage=0,completed=false,hold=null,serial=8000,scene=null,breached=false,saveEnabled=true;
 const key=(campaign?'pink-wars-m09-checkpoint-v1-':'pink-wars-preview-m09-checkpoint-v1-')+characterId;
 // The only additional saved fact is a confirmed Brute defeat. Keep the v1
 // route/ordered objectives compatible with existing menu and campaign saves.
 function save(){
  if(!saveEnabled)return;
  try{
   if(completed){storage?.removeItem(key);return;}
   const reunionPhase=stage===L.STAGE_INDEX.meeting&&breached&&scene?.phase==='sphere'?'sphere':undefined;
   storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],breached,reunionPhase}));
  }catch{}
 }
 const topology=new Map([[0,baseCollisions]]);
 let appliedTopology=-1;
 function world(){
  const gate=done.has('access'),mask=Number(gate)+2*Number(breached);
  if(mask!==appliedTopology){
   if(!topology.has(mask))topology.set(mask,L.buildCollisions({open:gate?['access']:[],reunionBroken:breached}));
   const cols=topology.get(mask);
   game.replaceObstacles(cols);h.setObstacles(cols);appliedTopology=mask;
  }
  // These visual states still follow every objective, including ordinary
  // advances that do not alter any geometry.
  h.setDoor('access',gate);h.setLine(!done.has('core'));h.setIrrigation?.(done.has('pavilion'));
 }
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function fresh(cp){
  game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:9});game.enableArmorShield();game.enableProjectedShields();
  game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);
  game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();hold=null;h.clear();appliedTopology=-1;world();place(cp);
  const height=game.traversal?.height??L.createTraversal().height;
  for(const p of L.SUPPLIES){const y=height(p.x,p.z);if(y>0)game.addPickup({...p,y,id:game.nextId++,until:Infinity});}
 }
 const alive=id=>(groups.get(id)||[]).filter(id=>game.enemies.some(e=>e.id===id&&e.hp>0)).length;
 function deploy(id,units=L.ENCOUNTERS[id]||[],physicalEntry=false){
  if(groups.has(id))return;const ids=[];game.wave=9;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of units){
   game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.spawnEnemy();const e=game.enemies.at(-1);if(!e)continue;
   configureUnit(e,u,9);
   if(physicalEntry&&e.arrivalPending){
    // Unlike the standard squads, the Brute has already been seen crossing
    // the glazing. Activate this one immediately instead of opening a portal.
    e.arrivalPending=false;e.arrivalVisible=true;e.yaw=1.54;e.attackTimer=Math.max(e.attackTimer||0,.95);
    game.event('spawn',{id:e.id,x:u.x,y:game.surfaceHeight(u.x,u.z)+e.aimHeight,z:u.z});
   }
   const floor=game.surfaceHeight(u.x,u.z);e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m09Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}ids.push(e.id);
  }
  game.toSpawn=0;groups.set(id,ids);
 }
 function setStage(i){
  stage=i;
  if(stage===L.STAGE_INDEX.control)deploy('rondesControle',L.CONTROL_PATROLS);
  if(stage>L.STAGE_INDEX.control&&groups.has('rondesControle')){
   const ids=new Set(groups.get('rondesControle'));game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete('rondesControle');
  }
  const s=L.STAGES[i];game.checkpointPosition={...s.checkpoint,id:s.id,label:s.label};h.stage(i,s);zones.reset();save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);
  // A timed hold already issued its instructions at the start; never replay
  // those lines upon success. The console sends its distinct confirmation.
  if(id==='control')h.say('control-complete');else if(id!=='meeting'&&id!=='extraction')h.say(id);if(id==='access')h.cue('door');if(id==='pavilion'){h.cue('valve');h.notice('IRRIGATION CIVILE · DÉBIT RÉTABLI · SURVEILLANCE ISOLÉE');}h.cue('stage');world();if(stage===8){completed=true;setStage(9);h.say('fin');h.finish();}else setStage(stage+1);}
 function fight(){
  breached=true;scene={phase:'combat',elapsed:0};world();place(REUNION_RETURN);
  deploy('meeting',[{form:'brute',x:GARDEN_REUNION.impact.x,z:GARDEN_REUNION.impact.z}],true);
  game.checkpointPosition={...REUNION_RETURN,id:'meeting',label:'Verrière · la jonction'};
  save();h.reunion('combat');
 }
 function sphere(){
  // Restore at the original cinematic handover point, with the original
  // broken bay, and no new encounter or unvalidated next objective.
  breached=true;scene={phase:'sphere',elapsed:0};world();place(REUNION_RETURN);
  game.checkpointPosition={...REUNION_RETURN,id:'meeting',label:'Verrière · la jonction'};
  save();h.reunion('sphere');
 }
 function tickReunion(dt){
  if(!scene)return;
  if(scene.phase==='film'){
   scene.elapsed=Math.min(REUNION_DURATION,scene.elapsed+dt);
   if(!breached&&scene.elapsed>=REUNION_IMPACT){breached=true;world();h.reunion('impact');}
   if(scene.elapsed>=REUNION_DURATION)fight();
  }else if(scene.phase==='combat'&&alive('meeting')===0){
   // During uninterrupted play keep the existing position. Only reloading
   // relocates to the authored safe checkpoint.
   scene={phase:'sphere',elapsed:0};save();h.reunion('sphere');
  }else if(scene.phase==='sphere'){
   if(!h.canReunite())return;
   scene.elapsed=Math.min(SPHERE_EXCHANGE_DURATION,scene.elapsed+dt);
   if(scene.elapsed>=SPHERE_EXCHANGE_DURATION){scene=null;advance();h.reunion('end');}
  }
 }
 function begin(it){if(L.HOLDS[it.id]){const total=stageCycleSeconds(9,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total};h.say(it.id);h.cue('hold');}else advance();}
 function resumeCue(){
  const id=L.STAGES[stage].id;
  if(id==='access')return 'intro';
  if(stage<=L.STAGE_INDEX.meeting)return 'approach-resume';
  if(id==='core')return 'reunion-resume';
  return id+'-resume';
 }
 const api={
  get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[];},get opened(){return done.has('access')?['access']:[];},get pending(){return[];},get n08(){return null;},
  get reunion(){return scene?{...scene,broken:breached}:null;},get reunionBroken(){return breached;},get partnerStage(){return scene&&scene.phase!=='film'?L.STAGE_INDEX.meeting+1:stage;},
  get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},
  groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
  start({resume=false,deferSave=false}={}){
   saveEnabled=!deferSave;done.clear();stage=0;completed=false;scene=null;breached=false;let resumeSphere=false;
   if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<9&&Array.isArray(p.done)&&p.done.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;for(const id of p.done)done.add(id);breached=done.has('meeting')||(stage===L.STAGE_INDEX.meeting&&p.breached===true);resumeSphere=stage===L.STAGE_INDEX.meeting&&breached&&p.reunionPhase==='sphere';}}catch{}
   fresh(L.STAGES[stage].checkpoint);
   // Set scene before setStage saves, so even an interrupted boot keeps the
   // validated defeat. The rendering hook is emitted only after the stage.
   if(resumeSphere)scene={phase:'sphere',elapsed:0};
   setStage(stage);if(resumeSphere)sphere();else if(stage===L.STAGE_INDEX.meeting&&breached)fight();else h.say(resumeCue());
  },
  activateCheckpoint(){saveEnabled=true;save();},
  restoreCheckpoint(){const resumeSphere=stage===L.STAGE_INDEX.meeting&&breached&&scene?.phase==='sphere';completed=false;scene=null;fresh(L.STAGES[Math.min(stage,8)].checkpoint);if(resumeSphere)scene={phase:'sphere',elapsed:0};setStage(Math.min(stage,8));if(resumeSphere)sphere();else if(stage===L.STAGE_INDEX.meeting&&breached)fight();else h.say(resumeCue());h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
  available(id){return !completed&&!hold&&!scene&&(!L.ENCOUNTERS[id]?.length||zones.active())&&id===L.STAGES[stage].id&&!done.has(id)&&(id==='access'||id==='meeting'||alive(id)===0);},
  nearInteraction(){const p=game.player;return L.INTERACTIONS.find(i=>!zones.automatic(i)&&api.available(i.id)&&Math.abs(p.elevation-i.y)<1.2&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius)||null;},
  interact(){if(game.state!=='playing')return null;zones.enter(game.player,stage,id=>{if(id!=='meeting')deploy(id);});const it=api.nearInteraction();if(!it)return null;if(it.id==='meeting'){if(!h.canReunite()){h.notice('LES ARMURES SE SYNCHRONISENT');return null;}scene={phase:'film',elapsed:0};h.reunion('film');}else begin(it);return it;},
  update(dt=0){
   if(completed||game.state!=='playing')return;
   tickReunion(dt);
   if(scene?.phase==='film'||scene?.phase==='sphere')return;
  zones.enter(game.player,stage,id=>{if(id!=='meeting')deploy(id);});
  const objective=L.INTERACTIONS[stage];
  if(zones.active()&&zones.automatic(objective)&&api.available(objective.id)){begin(objective);return;}

   if(hold&&game.time>=hold.until){hold=null;advance();}
   if(game.player.elevation<-48){game.damage(18);place(scene?.phase==='combat'?REUNION_RETURN:L.STAGES[stage].checkpoint);h.notice('RAVIN · RETOUR AU POINT DE CONTRÔLE');}
   // A machine falling into the ravine cannot make the current objective impossible.
   for(const e of [...game.enemies])if(e.m09Group&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
  }
 };return api;
}
