import {stepM01Trigger} from './m01-frame-work.js';
import {m01bisShotCollider} from './m01bis-ballistics.js?v=1';
import {fieldAttackSize} from './campaign-wave-rhythm.js';
import {removeRebuiltRobot} from './rebuilt-combat-feedback.js';
import {queueCampaignArrival,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preferCampaignPatrol} from './campaign-physical-arrivals.js';
import {CampaignLevel1} from './campaign-level1.js';
import {ArenaGame} from './game-logic.js';
import {m01VisualBank} from './m01bis-defense-visual-bank.js';
import {ENCOUNTERS,HOLDS,HOLD_WAVES} from './m01-extension-layout.js';
import {m01DefenseObstacles} from './m01-defense-layout.js';
import {COLLIDERS,BIS_ARCHIVE_BALLISTICS,FIELD_SECTORS,archiveGround,terraceHeight,canOccupy,m01SolidObstacles} from './m01bis-world.js?v=continuite-1-guide-collisions-1-fptl-v66';
import {isM01StationSafe} from './m01bis-station-safety.js?v=1';
// Use the canonical rosters and enemy construction. Only sites change to fit
// the reconstructed Caserne rather than the legacy floor plan.
import {fieldRoster} from './m01bis-field-data.js?v=caserne-sure-v66';
import {attachM01Cerbere,bindM01CerbereModel} from './m01bis-cerbere.js?v=feel-1';
import {CERBERE_STAGE,CERBERE_SPAWN} from './m01bis-cerbere-config.js';
const locations=Object.freeze({
 nid:[[0,-7.2],[-4.0,-14.45],[2.65,-14.13]],
 nid2:[[-4.55,-30.6],[2.8,-30.3],[7.0,-29.3]],
 copie1:[[116,-62],[118.5,-62],[120.6,-62]],
 copie2:[[117,-56],[122,-56],[124.5,-56]],
 copie3:[[118,-50],[120.25,-50],[123.2,-50]],
 sortie:[[116,-53],[120.75,-53],[118.1,-48]]
});
const mappedSites=new Map();
for(const [id,spots] of Object.entries(locations)){
 const roster=ENCOUNTERS[id].units;
 if(roster.length!==spots.length||spots.some(([x,z])=>!canOccupy(x,z,id==='copie3' ? 1.05:.85,...(x>100?Array(10).fill(true):[]))))throw Error('Renfort incompatible avec le plan : '+id);
 mappedSites.set(id,spots.map(([x,z],i)=>({...roster[i],x,z})));
}
export const generatorSites=id=>mappedSites.get(id)??[];
function firstFieldBurst(stage,roster){
 const sites=roster.slice(0,fieldAttackSize(roster.length));
 return stage===8?[{form:'stalker'},...sites]:sites;
}
export function primeM01OpeningVisuals({T,scene,stage}){
 const at=stage===22||stage===23?stage:Object.keys(FIELD_SECTORS).map(Number).find(n=>n>=stage)??8;
 const roster=at>=22&&(stage===22||stage===23)?generatorSites(stage===22?'copie1':'sortie'):firstFieldBurst(at,fieldRoster(at));
 if(at===22||at===23)battleBlueprint('copie');
 else if(at!==CERBERE_STAGE)battleBlueprint('field',at);
 return m01VisualBank(T,scene).prime(roster);
}
export function prepareM01Transition({T,scene,stage}){
 const archives=stage===22;
 battleBlueprint(archives?'copie':'field',archives?undefined:stage);
 const roster=archives?generatorSites('copie1'):firstFieldBurst(stage,fieldRoster(stage));
 return m01VisualBank(T,scene).prime(roster,1);
}
const doorway={x:2.15,z:-37.15,hx:2.86,hz:.23,y:0,height:5.48,kind:'door'};
const bounds={minX:-17.9,maxX:17.9,minZ:-45.1,maxZ:25.65};
const cover=COLLIDERS.map(([x,z,hx,hz],i)=>({x,z,hx,hz,y:0,height:i<17||hz>3.9?3.5:Math.min(1.7,.77+Math.max(hx,hz)*.12),kind:i<17?'wall':'cover'})).map(b=>m01bisShotCollider(b));
const archiveBounds={minX:111.08,maxX:127.30,minZ:-65.36,maxZ:-41.88};
const archiveCover=BIS_ARCHIVE_BALLISTICS.map(([x,z,hx,hz],i)=>({x,z,hx,hz,y:0,height:i<6||hz>4?3.5:Math.min(1.82,.81+Math.max(hx,hz)*.19),kind:i<6?'wall':'cover'}));
// Les limites d'un secteur servaient à la fois de clôture pour les ennemis et de plafond pour les
// balles : un ennemi n'osait pas suivre le joueur hors de son bâtiment et un tir s'arrêtait net au
// bord de la zone suivante. Désormais seule l'enceinte de la caserne borne le combat ; les ennemis
// marchent où le joueur peut marcher (mêmes portes, mêmes seuils) et les balles ne sont arrêtées que
// par de vrais obstacles : murs et accessoires de tous les secteurs.
export const STATION_HULL=Object.freeze({minX:-18.6,maxX:129.5,minZ:-99.5,maxZ:26.5});
const stationGround=(x,z)=>x>106.2&&z>-86.22?archiveGround(z):x>85.08&&z<-75?terraceHeight(x):0;
const insideArea=(a,x,z,r)=>x>a.minX+r&&x<a.maxX-r&&z>a.minZ+r&&z<a.maxZ-r;
const sectorWalls=(stage,field)=>[...(field.walls||[]).map(([x,z,hx,hz])=>({x,z,hx,hz,y:0,height:3.5,kind:'wall'})),
 ...(field.props||[]).map(([x,z,hx,hz])=>({x,z,hx,hz,y:0,height:Math.min(1.75,.78+Math.max(hx,hz)*.16),kind:'cover'}))]
 .map(o=>m01bisShotCollider(stage===18?{...o,y:0,height:8}:o,stage));
const wallKey=o=>[o.x,o.z,o.hx,o.hz].map(v=>Math.round(v*100)).join(',');
// Obstacles des autres secteurs et de la caserne, sans doublon avec ceux du secteur courant.
export function neighbourObstacles(own,exceptStage){
 const seen=new Set(own.map(wallKey)),out=[];
 const take=list=>{for(const o of list){const k=wallKey(o);if(seen.has(k))continue;seen.add(k);out.push({...o});}};
 for(const [id,field] of Object.entries(FIELD_SECTORS))if(Number(id)!==exceptStage)take(sectorWalls(Number(id),field));
 take(cover);take(archiveCover);take(m01SolidObstacles());take(m01DefenseObstacles());
 return out;
}
export const stationObstacles=()=>neighbourObstacles([],null);
const blueprints=new Map();
const blueprintWork={built:0,reused:0};
function battleBlueprint(kind,fieldStage,boss=false){
 const key=kind+':'+(fieldStage??'')+':'+Number(boss);
 let blueprint=blueprints.get(key);
 if(blueprint){blueprintWork.reused++;return blueprint;}
 const field=kind==='field'?FIELD_SECTORS[fieldStage]:null;
 const own=field?sectorWalls(fieldStage,field):kind==='groupe'?[...cover,doorway]:archiveCover;
 blueprint=boss?own:[...own,...neighbourObstacles(own,fieldStage)];
 blueprints.set(key,blueprint);blueprintWork.built++;return blueprint;
}
export function m01BattleBlueprintStats(){return {...blueprintWork};}
export const AVENUE_ROUND=Object.freeze({
 range:12,points:Object.freeze([[48,-45],[50.5,-45],[50.5,-42.5],[48,-42.5]].map(Object.freeze))
});
export function createGeneratorDefense(options){return makeDefense('groupe',options);}
export function createArchivesDefense(options){return makeDefense('copie',options);}
export function createFieldEncounter(stage,options){return makeDefense('field',{...options,fieldStage:stage});}
export function createCerbereEncounter(options){return makeDefense('field',{...options,fieldStage:CERBERE_STAGE,boss:true});}
function makeDefense(key,{T,hero,scene,official=false,fieldStage,boss=false,bossAsset=null,prewarm=true,feedback=null,onNanoDrop=null,stationFlags=null,done=()=>{},failed=()=>{}}){
 const field=key==='field'?FIELD_SECTORS[fieldStage]:null;
 const area=field?.bounds??(key==='groupe'?bounds:archiveBounds);
 const open=!boss;
 // Le boss garde sa salle ; tous les autres combats couvrent la caserne entière.
 const limits=open?STATION_HULL:area;
 const game=new CampaignLevel1(battleBlueprint(key,fieldStage,boss).map(o=>({...o})),Math.random,hero);
 // Keep the legacy chapter's mission state machine out of this alternate route.
 const height=open?stationGround:(x,z)=>fieldStage===18||boss?archiveGround(z):0;
 const flags=typeof stationFlags==='function'?stationFlags:null;
 const stationWalk=(x,z,r=.3)=>!isM01StationSafe({x,z})&&(insideArea(area,x,z,0)||canOccupy(x,z,Math.min(Math.max(r,.12),.7),...flags()));
 game.traversal={height,surfaces:()=>[],routeForSurface:()=>null,bounds:limits,routes:[],lifts:[],...(open&&flags?{canWalk:stationWalk}:{})};
 game.player.worldBounds=boss?{...area,min:Math.min(area.minX,area.minZ)-3,max:Math.max(area.maxX,area.maxZ)+3}:limits;game.replaceObstacles(game.obstacles);game.stage=key==='groupe'?'x-groupe':'x-copie';game.hideoutPreparationChecked=true;
 if(onNanoDrop)game.missionNanoDrop=enemy=>onNanoDrop(game,enemy);
 if(official)game.configureWeaponAccess({mode:'campaign',level:1});
 game.enableArmorShield();game.enableProjectedShields();
 // Personne n'apparaît : une machine est déjà en patrouille hors de vue, ou elle franchit un portail électrique.
 game.campaignArrivalPolicy=open;
 const bossModel=boss&&bossAsset?bindM01CerbereModel(T,bossAsset):null;
 let running=false,resolved=false,planned=[],end=0,over=false,pending=[],queue=[],refill=0;
 const visual=m01VisualBank(T,scene);
 const marks=new Map(),lootOrdinals=new Map();
 function render(dt=0){
  visual.begin();
  const ids=new Set();
  for(const e of visibleCampaignEnemies(game)){
   if(e.cerbere01){if(bossModel){ids.add(e.id);if(!marks.has(e.id)){marks.set(e.id,bossModel.root);scene.add(bossModel.root);}bossModel.update(e,dt);feedback?.mark(e,bossModel.root,dt);}continue;}
   ids.add(e.id);let mesh=marks.get(e.id);
   if(!mesh){mesh=visual.take(e);marks.set(e.id,mesh);scene.add(mesh);}
   mesh.position.set(e.x,e.elevation||0,e.z);mesh.rotation.y=e.yaw||0;mesh.userData.animate?.(game.time,e.phase,true,e,game.time);feedback?.mark(e,mesh,dt);
  }
  for(const [id,m] of marks)if(!ids.has(id)){removeRebuiltRobot(scene,m,game,id,feedback,m===bossModel?.root?'cerbere':null);marks.delete(id);}
  return visual.end();
 }
 // `cache` : la zone est encore fermée ou la partie se charge ; ses occupants y patrouillent avant l'arrivée du joueur.
 function start({cache=false,joueur=null}={}){
  if(running||resolved)return false;
  if(joueur)Object.assign(game.player,{x:joueur.x,z:joueur.z,elevation:height(joueur.x,joueur.z)});
  running=true;over=false;
  if(field){queue=boss?[]:fieldRoster(fieldStage);refill=game.time;planned=[];end=Infinity;
   if(fieldStage===8&&!boss){
    const [[x,z],[nx,nz]]=AVENUE_ROUND.points,heading=Math.atan2(nx-x,nz-z);
    const guard=addEnemy({form:'stalker',x,z},'avenue-round');
    Object.assign(guard,{optionalRound:true,arrivalPending:false,awareness:'patrol',alertedUntil:0,lastKnownX:x,lastKnownZ:z,patrolRoute:AVENUE_ROUND,patrolIndex:1,patrolAngle:heading,yaw:heading+Math.PI});
   }
   if(boss){const e=attachM01Cerbere(game.makeEnemy('scuttler',{...CERBERE_SPAWN,id:0,yaw:0}),game);e.m01NanoKey='cerbere';game.enemies.push(e);}
  }
  if(field&&!boss&&queue.length)vague(cache,false);
  if(!field){planned=HOLD_WAVES[key].map(([t,key])=>({at:game.time+t,key}));end=game.time+HOLDS[key];}
  game.player.hp=100;game.invulnerable=0;game.state='playing';game.toSpawn=0;game.nextWave=Infinity;game.spawnTimer=Infinity;
  return true;
 }
 function reset(){lootOrdinals.clear();running=resolved=over=false;planned=[];pending=[];queue=[];game.activePortals=[];game.enemies=[];game.bullets=[];game.player.hp=100;game.triggerHeld=false;game.state='playing';render();}
 const loin=(x,z,d)=>Math.hypot(x-game.player.x,z-game.player.z)>=d;
 const libre=(x,z)=>!game.enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.z-z)<2.2);
 const cachee=(x,z)=>loin(x,z,15)&&!!game.blocked({x:game.player.x,y:height(game.player.x,game.player.z)+1.55,z:game.player.z},{x,y:height(x,z)+1,z});
 // Poste d'une machine : d'abord un poste de la zone hors de vue, sinon le sien, jamais à moins de 8 m du joueur.
 function poste(site){
  const postes=[site,...fieldRoster(fieldStage)].filter(p=>libre(p.x,p.z));
  const p=postes.find(p=>cachee(p.x,p.z))??postes.find(p=>loin(p.x,p.z,8))??postes.sort((a,b)=>Math.hypot(b.x-game.player.x,b.z-game.player.z)-Math.hypot(a.x-game.player.x,a.z-game.player.z))[0]??site;
  return {...site,x:p.x,z:p.z};
 }
 function vague(cache=false,renfort=true){
  for(let i=0,n=fieldAttackSize(queue.length);i<n;i++){
   const site=queue.shift(),e=addEnemy(cache?site:poste(site),'field-'+fieldStage);
   if(cache)Object.assign(e,{awareness:'patrol',alertedUntil:0,lastKnownX:e.x,lastKnownZ:e.z});else entrer(e,renfort);
  }
 }
 // Un renfort arrivé hors de vue marche vers la dernière position connue ; les premiers occupants, eux, ne savent rien.
 function entrer(e,renfort=true){
  if(!open)return;
  if(!(game.time>0))game.time=.02;
  const {awareness,lastKnownX,lastKnownZ,lastKnownHeight}=e;
  if(!preferCampaignPatrol(game,e))queueCampaignArrival(game,e);
  else if(renfort)Object.assign(e,{awareness,lastKnownX,lastKnownZ,lastKnownHeight,alertedUntil:game.time+15});
 }
 function addEnemy(site,id){
   const e=game.makeEnemy(site.form,{...site,id:0,yaw:0});
   const ordinal=lootOrdinals.get(id)||0;lootOrdinals.set(id,ordinal+1);
   e.m01NanoKey=id+':'+ordinal;
   e.extension=id;e.worldBounds=limits;if(open&&flags)e.worldCanWalk=stationWalk;
   if(site.elite){e.elite=true;e.hp*=1.8;e.maxHp=e.hp;e.radius=Math.max(e.radius,1.05);}
   if(site.role){e.defense={x:site.x,z:site.z,role:site.role,facing:site.facing||0};e.awareness='patrol';}
   game.enemies.push(e);return e;
 }
 function deploy(id){
  const before=game.encounter;game.encounter=(ENCOUNTERS[id].tier||1)-1;
  for(const site of generatorSites(id))entrer(addEnemy(site,id));
  game.encounter=before;
 }
 function update(p,dt,pressed,aim,clockDt=dt){
  if(over||!running&&!game.enemies.length)return;
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:height(p.x,p.z)+(p.jumpY||0),verticalSpeed:0,grounded:!(p.jumpY>0),crouched:!!p.crouched});
  if(clockDt>dt)game.time+=clockDt-dt;
  stepM01Trigger(game,pressed,dt,aim);
  ArenaGame.prototype.step.call(game,dt,{yaw:p.yaw});
  const required=field?game.enemies.reduce((n,e)=>n+Number(!e.optionalRound),0):0;
  if(field&&queue.length){
   if(required>0)refill=game.time+4;
   if(required===0&&game.time>=refill){vague();refill=game.time+1.25;}
  }
  while(planned[0]?.at<=game.time){
   const id=planned.shift().key;
   if(key==='copie'){
    pending.push({id,at:game.time});
   }else deploy(id);
  }
  while(pending[0]?.at<=game.time)deploy(pending.shift().id);
  if(game.state==='over'){over=true;failed();}
  else if(running&&(field?!queue.length&&!game.enemies.some(e=>!e.optionalRound):game.time>=end)){if(field)game.enemies=game.enemies.filter(e=>!e.optionalRound);running=false;resolved=true;if(key==='copie'){deploy('sortie');game.grantCharges(1);}done();}
  const liveBuilds=render(dt);
  // Fill the next authored wave while the current one is already visible,
  // or while its portal charges. Leave the wave clock and roster untouched.
  if(prewarm&&!liveBuilds&&running&&!boss){
   const next=field?queue.slice(0,fieldAttackSize(queue.length)):generatorSites(pending[0]?.id??planned[0]?.key);
   if(next.length)visual.prime(next,1);
  }
 }
 // Joueur encore à l'abri de la caserne : la zone vit, sans rien savoir de lui.
 function veille(dt){
  if(!running||over)return;
  Object.assign(game.player,{x:129,z:26,elevation:0,verticalSpeed:0,grounded:true});
  ArenaGame.prototype.step.call(game,dt,{yaw:0});game.player.hp=100;game.bullets.length=0;game.drainEvents();render(dt);
 }
 function resumeExit(){
  if(key!=='copie'||running||resolved)return false;
  resolved=true;game.state='playing';game.player.hp=100;game.invulnerable=0;game.toSpawn=0;game.nextWave=Infinity;game.spawnTimer=Infinity;deploy('sortie');return true;
 }
 return {game,start,reset,update,veille,resumeExit,visualStats:()=>visual.stats(),get running(){return running;},get resolved(){return resolved;},get hold(){return running&&!field?{remaining:Math.max(0,end-game.time),total:HOLDS[key]}:null;}};
}
