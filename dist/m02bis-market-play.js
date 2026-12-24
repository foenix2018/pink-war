import {makeStreetPatrolVisuals} from './m02bis-patrol-visuals.js';
import {removeRebuiltRobot} from './rebuilt-combat-feedback.js';
import {assignAuthoredRound,authoredRound} from './authored-patrol.js';
import {configureUnit} from './ligne9-mission.js';
import {captureM02bisKit,restoreM02bisKit,isolateM02bisSelection} from './m02bis-kit.js';
import {m02CombatSpace,m02CombatBounds} from './m02-encounter-space.js?v=blender-1';
import {ArenaGame} from './game-logic.js';
import {createM02Extension} from './m02-extension.js?v=fronts-1';
import {ENCOUNTERS} from './m02-extension-layout.js';
import {createEnemyFactory} from './enemies.js';
import {STREET_PATROL} from './m02bis-world.js?v=usages-1';
import {createM02Street} from './m02-street.js?v=sas-lateral-1';
import {TRANSIT_CONSOLE} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
import {queueCampaignArrival,resetCampaignArrivals,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preferCampaignPatrol} from './campaign-physical-arrivals.js';
export const M02_STREET_ROUNDS=Object.freeze([
 authoredRound([[-1,22],[-1,18],[1,18],[1,22]],11),
 authoredRound([[1,7],[1,3],[-1,3],[-1,7]],12),
 authoredRound([[0,-3],[2,-3],[2,-7],[0,-7]],13),
 authoredRound([[2,-25],[2,-29],[.5,-29],[.5,-25]],14),
 authoredRound([[-1,-34],[1,-34],[1,-38],[-1,-38]],14)
]);
const M02_STREET_FORMS=['stalker','scuttler','seer','scuttler','stalker'];
// Un combat ne s'arrête plus à la porte de sa salle : ennemis et balles passent partout où le décor est ouvert.
const MARKET_SPACE=[78.6,98.2],STREET_SPACE=[-61.9,98.2],TOWER_SPACE=[-96.4,79.4];
const block=door=>m02CombatSpace({z0:MARKET_SPACE[0],z1:MARKET_SPACE[1],grille:door});
const glow=(T,color)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.3,roughness:.6});
export function makeM02MarketVisuals(T){
 const factory=createEnemyFactory({monster:new T.MeshStandardMaterial({color:0x333943,roughness:.65,metalness:.5}),monsterFace:new T.MeshStandardMaterial({color:0x222334}),cyan:glow(T,0x54d4fd),rose:glow(T,0xd94967),violet:glow(T,0xb362ee),pale:glow(T,0xe4eeed)},{detail:'low'});
 const securityFactory=createEnemyFactory({monster:new T.MeshStandardMaterial({color:0xe9ecee,roughness:.48,metalness:.45}),monsterFace:new T.MeshStandardMaterial({color:0x0b0d10}),cyan:glow(T,0xff2f45),rose:glow(T,0xff2f45),violet:glow(T,0x671425),pale:glow(T,0xc1121f)},{detail:'low'});
 const enc=ENCOUNTERS.eclaireurs;
 const pending=enc.units.map(u=>({...configureUnit({},u,enc.wave),helix:!!u.helix}));
 const reserve=new Map(),stats={prepared:0,reused:0};
 const key=e=>[e.form,!!e.elite,!!e.ranged,!!e.helix].join(':');
 const create=e=>(e.helix?securityFactory:factory).create(e.elite,e.ranged,e.form);
 return {factory,securityFactory,
  warmOne(){
   if(!pending.length)return false;
   const e=pending.shift(),id=key(e);
   try{const model=create(e),models=reserve.get(id)||[];models.push(model);reserve.set(id,models);stats.prepared++;return true;}
   catch(error){pending.length=0;console.warn('N2 / éclaireurs non préparés',error);return false;}
  },
  take(e){const model=reserve.get(key(e))?.pop();if(model){stats.reused++;return model;}return create(e);},
  stats:()=>({...stats})
 };
}
export function createMarketEncounter({T,hero,scene,stage,renderLegacyBolts=true,feedback=null,hooks={},visuals=null}){
 const bounds=m02CombatBounds(...MARKET_SPACE),streetBounds=m02CombatBounds(...STREET_SPACE);
 const game=new ArenaGame(block(false),Math.random,{height:()=>0,surfaces:()=>[],routeForSurface:()=>null,bounds,routes:[],lifts:[]},hero);
 // Personne n'apparaît : une machine patrouille déjà hors de vue, ou elle franchit un portail électrique.
 game.mode='campaign';game.missionLevel=2;game.grappleEnabled=false;game.campaignArrivalPolicy=true;
 const settle=game.settle.bind(game);
 // The rebuilt level owns the player's floor and vertical state. Arena still
 // settles its enemies and runs its canonical hitboxes, fire and combat timers.
 game.settle=(entity,dt,isPlayer)=>{if(!isPlayer)settle(entity,dt,isPlayer);};isolateM02bisSelection(game);
 game.enableArmorShield();game.enableProjectedShields();
 let opened=false,initialized=false,over=false,streetInUse=false,towerInUse=false,towerDoor=false,vaultDoor=false,dockAvailable=false;
 const ext=createM02Extension(game,{characterId:hero,hooks:{
  setObstacles(){game.replaceObstacles(towerInUse?epilogueBlocks(towerDoor,vaultDoor):block(opened));},
  setDoor(id,v){if(towerInUse){if(id==='tour'){towerDoor=v;hooks.towerDoor?.(v);}if(id==='coffre'){vaultDoor=v;hooks.vaultDoor?.(v);}if(id==='convoi')hooks.convoyDoor?.(v);return;}if(id==='grille'){opened=v;game.replaceObstacles(block(v));if(v&&initialized)hooks.opened?.();}},
  finale(){if(dockAvailable)hooks.finale?.();},
  stage(i){if(towerInUse){hooks.towerStage?.(i);return;}if(initialized&&i==='x-grille')hooks.cleared?.();}
 }});
 function deployPatrol(){
  game.toSpawn=5;game.spawned=0;game.wave=2;
  for(let i=0;i<STREET_PATROL.length;i++){
   const [x,z]=STREET_PATROL[i];
   game.activePortals=[{id:100+i,x,z,yaw:0,openedAt:game.time}];game.spawnEnemy();
   const enemy=game.enemies.at(-1);
   if(enemy){
    configureUnit(enemy,{form:M02_STREET_FORMS[i],x,z},2);
    assignAuthoredRound(enemy,M02_STREET_ROUNDS[i]);
    if(!preferCampaignPatrol(game,enemy))queueCampaignArrival(game,enemy);
   }
  }
  game.activePortals=[];game.toSpawn=0;game.spawnTimer=Infinity;game.nextWave=Infinity;
 }
 const street=createM02Street(game,{transitConsole:TRANSIT_CONSOLE,deploy:deployPatrol,earlyPatrol:true,onStage:(i,reason)=>{if(reason!=='restore')hooks.streetStage?.(i,reason,street.snapshot);if(i===2)game.replaceObstacles(streetBlocks());},onEpilogue:()=>hooks.streetEpilogue?.()});
 const streetBlocks=()=>m02CombatSpace({z0:STREET_SPACE[0],z1:STREET_SPACE[1],grille:true,barrage:stage()>=12});
 const epilogueBlocks=(open,vault)=>m02CombatSpace({z0:TOWER_SPACE[0],z1:TOWER_SPACE[1],grille:true,barrage:true,sas:true,tour:open,coffre:vault,quai:dockAvailable});
 function towerStart(n,p){
  if(towerInUse&&!over)return;
  const previous=captureM02bisKit(game,hero),recover=game.state==='over';
  towerInUse=true;towerDoor=false;vaultDoor=false;over=false;streetInUse=false;game.hideoutPreparationChecked=true;
  const envelope=m02CombatBounds(...TOWER_SPACE);
  game.traversal.bounds=envelope;game.player.worldBounds=envelope;
  resetCampaignArrivals(game);game.enemies=[];game.bullets=[];game.pickups=[];game.state='playing';game.player.hp=100;game.invulnerable=0;game.nextWave=Infinity;
  function place(){Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0,verticalSpeed:0,grounded:true});}
  place();
  if(n<=14)ext.beginEpilogue();
  else{
   const stageId=({15:'x-tour',16:'x-badge',17:'x-coffre',18:'x-manifeste',19:'x-quai',20:'x-fin',21:'x-fin',22:'x-fin'})[n];
   if(!ext.restoreCheckpoint({version:2,characterId:hero,stage:stageId,opened:['grille','tour',...(n>=18?['coffre']:[])],...(n===19&&!dockAvailable||n>=20?{restore:[]}:{}),done:['registre-soins','batterie','radio',...(n>=17?['badge']:[]),...(n>=19?['lecteur','manifeste']:[])]}))throw Error('État du Transit invalide');
   place();
  }
  game.replaceObstacles(epilogueBlocks(towerDoor,vaultDoor));
  restoreM02bisKit(game,previous,{recover});
 }
 function streetStart(n,p,patrolCleared=false){
  if(streetInUse&&game.state==='playing')return;
  const previous=captureM02bisKit(game,hero),recover=game.state==='over';
  streetInUse=true;over=false;game.hideoutPreparationChecked=true;
  game.traversal.bounds=streetBounds;game.player.worldBounds=streetBounds;
  game.replaceObstacles(streetBlocks());
  resetCampaignArrivals(game);game.enemies=[];game.bullets=[];game.pickups=[];game.state='playing';game.player.hp=100;game.invulnerable=0;game.nextWave=Infinity;
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:p.y||0,verticalSpeed:0,grounded:true});
  street.start({stage:n-10,patrolCleared});
  restoreM02bisKit(game,previous,{recover});
 }
 function reset(n){
  initialized=false;over=false;opened=n>=9;streetInUse=false;towerInUse=false;game.traversal.bounds=bounds;game.player.worldBounds=bounds;game.hideoutPreparationChecked=true;
  for(const o of enemies.values())scene.remove(o);
  enemies.clear();resetCampaignArrivals(game);
  const ok=ext.restoreCheckpoint({version:2,characterId:hero,stage:n>=9?'x-rue':n>=8?'x-grille':'x-eclaireurs',opened:n>=9?['grille']:[],
    done:['registre-soins','batterie','radio'],restore:n===7?['eclaireurs']:[]});
  if(!ok)throw Error('État de départ du marché invalide');
  // Never write a real campaign checkpoint; the preview owns its storage.
  game.pickups=[];game.nextWave=Infinity;game.spawnTimer=Infinity;
  initialized=true;
 }
 const visualKit=visuals??makeM02MarketVisuals(T),{factory,securityFactory}=visualKit;
 const streetPatrolVisuals=makeStreetPatrolVisuals(M02_STREET_FORMS,factory.create);
 const enemies=new Map(),bullets=[];
 const orb=new T.SphereGeometry(.062,6,5),friendly=glow(T,0x89eaff),hostile=glow(T,0xf8517e);
 function mirror(dt){
  const live=new Set();
  for(const e of visibleCampaignEnemies(game)){
   live.add(e.id);let o=enemies.get(e.id);
   if(!o){o=streetInUse&&!e.helix?streetPatrolVisuals.take(e):e.extension==='eclaireurs'?visualKit.take(e):(e.helix?securityFactory:factory).create(e.elite,e.ranged,e.form);enemies.set(e.id,o);scene.add(o);}
   o.position.set(e.x,e.elevation||0,e.z);o.rotation.y=e.yaw||0;
   o.userData.animate?.(game.time,e.phase,true,e,game.time);feedback?.mark(e,o,dt);
  }
  for(const[id,o]of enemies)if(!live.has(id)){removeRebuiltRobot(scene,o,game,id,feedback);enemies.delete(id);}
  if(renderLegacyBolts)for(let i=0;i<Math.max(bullets.length,Math.min(game.bullets.length,70));i++){
   const bullet=game.bullets[i];let mesh=bullets[i];
   if(!mesh){mesh=new T.Mesh(orb,friendly);bullets[i]=mesh;scene.add(mesh);}
   mesh.visible=!!bullet&&bullet.weapon!=='arc';if(!mesh.visible)continue;
   mesh.material=bullet.enemy||bullet.team==='enemy'?hostile:friendly;
   mesh.position.set(bullet.x,bullet.y,bullet.z);
  }
 }
 function useDock(p){
  if(!dockAvailable||stage()!==19)return false;
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0});
  return ext.interaction()?.id==='commande-quai'&&ext.interact();
 }
 function enableDock(p){if(dockAvailable)return;dockAvailable=true;over=true;towerStart(stage(),p);}
 // Un combat commencé suit le joueur : retraite dans le couloir, la rue ou le parvis, les ennemis viennent aussi.
 const engaged=()=>game.enemies.some(e=>e.hp>0&&e.awareness&&e.awareness!=='patrol');
 const activeAt=p=>!over&&(!!ext.hold||(towerInUse&&stage()>=15&&(p.z< -61||engaged()))||(streetInUse&&stage()>=10&&stage()<=13)||(!streetInUse&&!towerInUse&&stage()>=7&&stage()<=9&&p.z>=78.6));
 function update(p,dt,fire,aim,motion={elevation:0,verticalSpeed:0,grounded:true,crouched:false}){
  const active=activeAt(p);
  // Fill the small reserve one model at a time in the quiet approach to the gate.
  // Never wait for it: checkpoint resumes and immediate entrances use the normal fallback.
  if(!streetInUse&&stage()<10&&!game.enemies.some(e=>e.hp>0))streetPatrolVisuals.warmOne();
  if(active){
   Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:p.y+motion.elevation,verticalSpeed:motion.verticalSpeed,grounded:motion.grounded,crouched:motion.crouched});
   if(fire||game.charge>0){const facing=aim();game.trigger(fire,dt,facing.origin,facing.direction);}
   else if(game.triggerHeld){game.triggerHeld=false;game.semiPending=false;}
   game.step(dt,{yaw:p.yaw});if(streetInUse)street.update();else ext.update();
   if(game.state==='over'){over=true;hooks.failed?.();}
  }
  mirror(dt);
 }
 // Abattu hors combat par une tourelle : même écran d'échec qu'en combat.
 function echec(){if(over||game.state!=='over')return;over=true;hooks.failed?.();}
 function crank(p){
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0});
  return ext.interact();
 }
 function useTower(p){
  if(!towerInUse||![16,17,18].includes(stage()))return false;
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0});
  const id=({16:'badge',17:'lecteur',18:'manifeste'})[stage()];
  if(ext.interaction()?.id!==id||id==='manifeste'&&ext.alive('coffre'))return false;
  if(!ext.interact())return false;
  if(id==='manifeste'){
   // The dock is not streamed yet. Rehydrate x-quai with its default reinforcement group on the next sector.
   if(!dockAvailable){game.enemies=game.enemies.filter(e=>e.extension!=='renfort');game.bullets=[];}
   return ext.takeJournal()||true;
  }
  return true;
 }
 function useStreet(p){Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:p.y||0});return street.interact();}
 reset(stage());
 return {game,activeAt,echec,captureKit:()=>captureM02bisKit(game,hero),restoreKit:(kit,options)=>restoreM02bisKit(game,kit,options),update,crank,reset,streetStart,useStreet,towerStart,useTower,useDock,enableDock,get street(){return street.snapshot;},get hold(){return ext.hold;},get opened(){return opened;}};

}
