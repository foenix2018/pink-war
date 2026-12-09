import {ArenaGame} from './game-logic.js';
import {createM02Extension} from './m02-extension.js';
import {createEnemyFactory} from './enemies.js';
import {MARKET_PROPS} from './m02bis-world.js?v=marche-3';
const wall=(x,z,hx,hz)=>({x,z,hx,hz,height:6,kind:'wall'});
const block=(door)=>[
 wall(-30,89,.19,9.12),wall(12,89,.18,9.12),wall(-9,98,21.1,.19),
 wall(-16.5,80,13.50,.24),wall(7.5,80,4.52,.24),
 ...(door?[]:[wall(0,80,3.04,.24)]),
 ...MARKET_PROPS.map(o=>({...o,kind:'cover'}))
];
export function createMarketEncounter({T,hero,scene,stage,hooks={}}){
 const bounds={minX:-30,maxX:12,minZ:79,maxZ:98};
 const game=new ArenaGame(block(false),Math.random,{height:()=>0,surfaces:()=>[],routeForSurface:()=>null,bounds,routes:[],lifts:[]},hero);
 game.mode='campaign';game.missionLevel=2;
 game.enableArmorShield();game.enableProjectedShields();
 let opened=false,initialized=false,over=false;
 const ext=createM02Extension(game,{characterId:hero,hooks:{
  setObstacles(){game.replaceObstacles(block(opened));},
  setDoor(id,v){if(id==='grille'){opened=v;game.replaceObstacles(block(v));if(v&&initialized)hooks.opened?.();}},
  stage(i){if(initialized&&i==='x-grille')hooks.cleared?.();}
 }});
 function reset(n){
  initialized=false;over=false;opened=n>=9;
  for(const o of enemies.values())scene.remove(o);
  enemies.clear();
  const ok=ext.restoreCheckpoint({version:2,characterId:hero,stage:n>=9?'x-rue':n>=8?'x-grille':'x-eclaireurs',opened:n>=9?['grille']:[],
    done:['registre-soins','batterie','radio'],restore:n===7?['eclaireurs']:[]});
  if(!ok)throw Error('État de départ du marché invalide');
  // Never write a real campaign checkpoint; the preview owns its storage.
  game.pickups=[];game.nextWave=Infinity;game.spawnTimer=Infinity;
  initialized=true;
 }
 const glow=color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.3,roughness:.6});
 const factory=createEnemyFactory({monster:new T.MeshStandardMaterial({color:0x333943,roughness:.65,metalness:.5}),monsterFace:new T.MeshStandardMaterial({color:0x222334}),cyan:glow(0x54d4fd),rose:glow(0xd94967),violet:glow(0xb362ee),pale:glow(0xe4eeed)},{detail:'low'});
 const enemies=new Map(),bullets=[];
 const orb=new T.SphereGeometry(.062,6,5),friendly=glow(0x89eaff),hostile=glow(0xf8517e);
 function mirror(){
  const live=new Set();
  for(const e of game.enemies){
   live.add(e.id);let o=enemies.get(e.id);
   if(!o){o=factory.create(e.elite,e.ranged,e.form);enemies.set(e.id,o);scene.add(o);}
   o.position.set(e.x,e.elevation||0,e.z);o.rotation.y=e.yaw||0;
   o.userData.animate?.(game.time,e.phase,true,e,game.time);
  }
  for(const[id,o]of enemies)if(!live.has(id)){scene.remove(o);enemies.delete(id);}
  for(let i=0;i<Math.max(bullets.length,Math.min(game.bullets.length,70));i++){
   const bullet=game.bullets[i];let mesh=bullets[i];
   if(!mesh){mesh=new T.Mesh(orb,friendly);bullets[i]=mesh;scene.add(mesh);}
   mesh.visible=!!bullet;if(!bullet)continue;
   mesh.material=bullet.enemy||bullet.team==='enemy'?hostile:friendly;
   mesh.position.set(bullet.x,bullet.y,bullet.z);
  }
 }
 function update(p,dt,fire,aim){
  if(!over&&stage()>=7&&stage()<=9&&p.x<11.5&&p.z>=80.18){
   Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0,verticalSpeed:0,grounded:true});
   const facing=aim();game.trigger(fire,dt,facing.origin,facing.direction);
   game.step(dt,{yaw:p.yaw});ext.update();
   if(game.state==='over'){over=true;hooks.failed?.();}
  }
  mirror();
 }
 function crank(p){
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0});
  return ext.interact();
 }
 reset(stage());
 return {game,update,crank,reset,get hold(){return ext.hold;},get opened(){return opened;}};
}
