import {assignAuthoredRound} from './authored-patrol.js';
import {createZoneProgression,stageCycleSeconds} from './campaign-zone-progression.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import {discoverNanoBlueprint} from './nano-forge.js';
import * as L from './m10-layout.js?v=195-veille-enveloppes1';
import {bastionStatus,configureBastionRx} from './m10-bastion-rx.js?v=rx2';
import {BASTION_ARENA,inBastionArena} from './m10-bastion-arena.js?v=1';
const noop=()=>{};
export function createM10Mission({game,characterId='ghju',hooks={},linksReady=true,storage=globalThis.localStorage}={}){
 const zones=createZoneProgression(10,L);
 const h={read:noop,setObstacles:noop,setDoor:noop,setLine:noop,openPortal:noop,say:noop,stage:noop,cue:noop,notice:noop,finish:noop,clear:noop,...hooks};
 const done=new Set(),reads=new Set(),groups=new Map();let stage=0,completed=false,hold=null,serial=10000,bastion=null,bossPhase=1,bossDefeated=false,arenaStarted=false;
 const checkpoint=()=>L.STAGES[stage].id!=='extraction'?L.STAGES[stage].checkpoint:bossDefeated?BASTION_ARENA.returnPoint:arenaStarted?BASTION_ARENA.retry:L.STAGES[stage].checkpoint;
 const doorOpen=()=>done.has('confinement')&&(!arenaStarted||bossDefeated);
 const key='pink-wars-m10-checkpoint-v1-'+characterId;
 function save(){try{storage?.setItem(key,JSON.stringify({version:1,stage,done:[...done],...(stage===L.INTERACTIONS.length-1?{bossPhase,bossDefeated,arenaStarted}:{})}));}catch{}}
 let collisionState=null;
 function world(force=false){
  const opened=new Set([...done].flatMap(id=>L.OPEN_FOR[id]||[]));
  if(doorOpen())opened.add(BASTION_ARENA.door.id);
  const state=[...opened].sort().join('|');
  if(force||collisionState!==state){
   const cols=L.buildCollisions({open:[...opened],linksReady});
   game.replaceObstacles(cols);h.setObstacles(cols);collisionState=state;
  }
  for(const id of ['security',...L.DOORS.map(d=>d.id)])h.setDoor(id,opened.has(id));
  h.setLine(!done.has('confinement'));
 }
 function place(p){Object.assign(game.player,{x:p.x,z:p.z,elevation:game.surfaceHeight(p.x,p.z),grounded:true,verticalSpeed:0,yaw:p.yaw||0});}
 function fresh(cp){pilot=null;
  game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:10});game.enableArmorShield();game.enableProjectedShields();
  game.ownedWeapons=new Set([game.weaponIndex,0,1,2,3,4,9,10].filter(i=>weaponAllowedForCharacter(i,characterId)));game.ammo=WEAPONS.map(w=>w.capacity);
  game.spawned=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;groups.clear();bastion=null;hold=null;h.clear();world(true);place(cp);
  const height=game.traversal?.height??L.createTraversal().height;
  for(const p of L.SUPPLIES){const y=height(p.x,p.z);if(y>=0)game.addPickup({...p,y,id:game.nextId++,until:Infinity});}
 }
 const alive=id=>(groups.get(id)||[]).filter(id=>game.enemies.some(e=>e.id===id&&e.hp>0)).length;
 function deploy(id){
  if(groups.has(id))return;const ids=[];game.wave=10;if(!Number.isFinite(game.spawned))game.spawned=0;
  for(const u of (id==='rondesEsplanade'?L.ESPLANADE_PATROLS:L.ENCOUNTERS[id])||[]){
   if(u.bastionRx&&bossDefeated)continue;
   game.toSpawn=1;game.activePortals=[{id:serial++,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.spawnEnemy();const e=game.enemies.at(-1);if(!e)continue;
   configureUnit(e,u,10);const floor=game.surfaceHeight(u.x,u.z);e.elevation=floor+(u.form==='probe'?3.2:0);e.homeHeight=floor;e.lastKnownHeight=game.player.elevation;e.awareness='search';e.alertedUntil=game.time+10;e.m10Group=id;if(u.patrolRoute){assignAuthoredRound(e,u.patrolRoute);e.lastKnownHeight=floor;}
   if(u.bastionRx){
    bastion=configureBastionRx(e,game,{phase:bossPhase,notice:h.notice});h.say('bastion-arrival');
   }
   ids.push(e.id);
  }
  game.toSpawn=0;groups.set(id,ids);
 }
 function enter(){
  if(L.STAGES[stage].id!=='extraction'){zones.enter(game.player,stage,deploy);return;}
  if(bossDefeated||!inBastionArena(game.player))return;
  if(!arenaStarted){arenaStarted=true;world();refreshCheckpoint();save();}
  deploy('extraction');
 }
 function recap(){const id=L.STAGES[stage].id;h.say(id==='archives'?'archive-resume':id==='confinement'?'capture-resume':id==='extraction'?'escape-resume':stage===0?'intro':'route-resume');}
 function refreshCheckpoint(){const s=L.STAGES[stage];game.checkpointPosition={...checkpoint(),id:s.id,label:s.label};}
 function setStage(i){
  stage=i;
  if(stage<=L.STAGE_INDEX.esplanade)deploy('rondesEsplanade');
  if(stage>L.STAGE_INDEX.esplanade&&groups.has('rondesEsplanade')){
   const ids=new Set(groups.get('rondesEsplanade'));game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete('rondesEsplanade');
  }
  const s=L.STAGES[i];refreshCheckpoint();h.stage(i,s);zones.reset();save();}
 function advance(){const id=L.STAGES[stage].id;done.add(id);if(!L.HOLDS[id])h.say(id);if(id==='archives')h.say('capture');if(L.OPEN_FOR[id])h.cue('door');world();if(stage===L.INTERACTIONS.length-1){completed=true;setStage(L.INTERACTIONS.length);try{storage?.removeItem(key);}catch{}h.say('fin');h.finish();}else setStage(stage+1);}
 function begin(it){if(L.HOLDS[it.id]){const total=stageCycleSeconds(10,it.id,L.HOLDS[it.id]);hold={id:it.id,total,until:game.time+total};h.say(it.id);h.cue('hold');}else advance();}
 // The console and east transfer cassettes are the existing archive assets.
 let pilot=null;
 const path=[[20,-70.25],[24.81,-70.25],[24.81,-73.25]];
 function steer(dx,dz,dt){
  if(!pilot||game.state!=='playing'||completed)return false;
  const [a,b,c]=path,step=3.1*Math.min(.10,Math.max(0,dt||0));
  const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const old=pilot, x=old.x+cap(dx||0,-1,1)*step,z=old.z+cap(dz||0,-1,1)*step;
  const arm={x:cap(x,a[0],b[0]),z:a[1]},bend={x:b[0],z:cap(z,c[1],b[1])};
  pilot=Math.hypot(x-arm.x,z-arm.z)<=Math.hypot(x-bend.x,z-bend.z)?arm:bend;
  if(Math.hypot(pilot.x-c[0],pilot.z-c[1])<.15){pilot=null;begin(L.INTERACTIONS[stage]);h.notice('CASSETTES EN LIGNE · Copie des archives HELIX.');return true;}
  return false;
 }
 const api={get pilot(){return pilot&&{...pilot};},steer,recall(){if(pilot){pilot=null;h.notice("Sphère rappelée · La liaison peut être reprise au terminal.");}},
  get stage(){return stage;},get stageId(){return L.STAGES[stage].id;},get completed(){return completed;},get done(){return[...done];},get reads(){return[...reads];},get opened(){return [...done].flatMap(id=>L.OPEN_FOR[id]||[]);},get pending(){return[];},get n08(){return null;},get bossDefeated(){return bossDefeated;},get arenaStarted(){return arenaStarted;},get bastion(){return bastion?.hp>0?bastionStatus(bastion):null;},
  get hold(){return hold&&hold.total>0?{name:hold.id,remaining:Math.max(0,hold.until-game.time),total:hold.total}:null;},
  groups:()=>Object.fromEntries([...groups].map(([id,units])=>[id,{deployed:units.length,alive:alive(id)}])),alive,
  start({resume=false}={}){
   done.clear();reads.clear();stage=0;completed=false;bossPhase=1;bossDefeated=false;arenaStarted=false;
   if(resume)try{const p=JSON.parse(storage?.getItem(key)||'null');if(p?.version===1&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<L.INTERACTIONS.length&&p.done?.length===p.stage&&p.done.every((id,i)=>id===L.INTERACTIONS[i].id)){stage=p.stage;for(const id of p.done)done.add(id);
    if(L.STAGES[stage].id==='extraction'){bossPhase=[1,2,3].includes(p.bossPhase)?p.bossPhase:1;bossDefeated=p.bossDefeated===true&&bossPhase===3;arenaStarted=p.arenaStarted===true||bossPhase>1;}}}catch{}
   fresh(checkpoint());setStage(stage);recap();
  },
  restoreCheckpoint(){completed=false;stage=Math.min(stage,L.INTERACTIONS.length-1);fresh(checkpoint());setStage(stage);recap();h.notice('POINT DE CONTRÔLE · '+L.STAGES[stage].label);},
  available(id){return !completed&&!hold&&(!L.ENCOUNTERS[id]?.length||zones.active()||id==='extraction'&&bossDefeated)&&id===L.STAGES[stage].id&&!(id==='extraction'&&!bossDefeated)&&!done.has(id)&&(id==='access'||id==='kessler'||alive(id)===0);},
  nearInteraction(){
   const p=game.player,step=L.INTERACTIONS.find(i=>!zones.automatic(i)&&api.available(i.id)&&Math.abs(p.elevation-i.y)<1.2&&Math.hypot(p.x-i.x,p.z-i.z)<i.radius);
   if(step)return step;
   // Zone calme : lectures et poste de recherche. Jamais des étapes de la mission ; seulement une fois le laboratoire sécurisé, et sans machine hostile à moins de 26 m.
   const quiet=q=>!completed&&!hold&&done.has(q.after)&&Math.abs(p.elevation-q.y)<1.2&&!game.enemies.some(e=>e.hp>0&&Math.hypot(e.x-q.x,e.z-q.z)<26);
   const r=L.READINGS.find(q=>quiet(q)&&Math.hypot(p.x-q.x,p.z-q.z)<q.radius);
   if(r)return {...r,kind:'reading',log:r.id};
   const v=L.VEILLE_POST;
   if(quiet(v)&&Math.hypot(p.x-v.reach.x,p.z-v.reach.z)<=v.radius)return {id:'veille',kind:'veille',x:v.x,z:v.z,y:v.y,radius:v.radius,label:v.label};
   return null;
  },
  interact(){
   if(game.state!=='playing')return null;enter();const it=api.nearInteraction();if(!it)return null;
   if(it.kind==='reading'){reads.add(it.id);h.read(it.id);return it;}
   if(it.kind==='veille'){h.cue('console');return it;}
   if(it.id==='archives'){if(!pilot){pilot={x:path[0][0],z:path[0][1]};h.notice('SPHÈRE · Pilote à droite puis vers le haut du conduit. Action : rappeler.');}return {...it,kind:'pilot'};}begin(it);return it;
  },
  update(){
   if(completed||game.state!=='playing')return;
  enter();
  if(bastion&&bastion.rx.phase!==bossPhase){bossPhase=bastion.rx.phase;refreshCheckpoint();save();}
  if(bastion&&bastion.hp<=0&&!bossDefeated){
   bossPhase=3;bossDefeated=true;world();refreshCheckpoint();save();
   discoverNanoBlueprint(game,'blindage');h.say('bastion-defeat');
   h.notice('BASTION-RX NEUTRALISÉ · REPRENDS LE SAS VERS LE QUAI');
  }
  const objective=L.INTERACTIONS[stage];
  if((zones.active()||objective?.id==='extraction'&&bossDefeated)&&zones.automatic(objective)&&api.available(objective.id)&&(objective.id!=='extraction'||Math.abs(game.player.elevation-objective.y)<1.2&&Math.hypot(game.player.x-objective.x,game.player.z-objective.z)<=objective.radius)){begin(objective);return;}

   // La portée ne sert qu’à déclencher la commande, pas à entretenir la liaison.
   if(hold&&game.time>=hold.until){hold=null;advance();}
   if(game.player.elevation<-48){game.damage(18);place(checkpoint());h.notice('QUAI · RETOUR AU POINT DE CONTRÔLE');}
   // A machine falling into the ravine cannot make the current objective impossible.
   for(const e of [...game.enemies])if(e.m10Group&&!e.bastionRx&&e.elevation<-40)game.enemies=game.enemies.filter(v=>v.id!==e.id);
  }
 };return api;
}
