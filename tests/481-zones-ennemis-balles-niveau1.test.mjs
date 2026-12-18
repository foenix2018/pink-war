import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFieldEncounter,createArchivesDefense,STATION_HULL,neighbourObstacles} from '../dist/m01bis-defense-play.js';
import {FIELD_SECTORS,canOccupy} from '../dist/m01bis-world.js';
import {isM01StationSafe} from '../dist/m01bis-station-safety.js';

// Niveau 1 (caserne) : un secteur n'enferme plus ses ennemis et ne coupe plus les balles.
const ALL_OPEN=()=>Array(10).fill(true);
const make=(stage,flags=ALL_OPEN)=>createFieldEncounter(stage,{T,hero:'ghju',scene:new T.Scene(),official:false,stationFlags:flags});
const aimAt=(p,t)=>()=>{const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz);return {origin:{x:p.x,y:1.45,z:p.z},direction:{x:dx/d,y:0,z:dz/d}};};
const inside=(a,x,z)=>x>a.minX&&x<a.maxX&&z>a.minZ&&z<a.maxZ;

test('les limites de combat sont l\'enceinte de la caserne, pas le secteur',()=>{
 for(const stage of [8,10,12,15,20,25]){
  const api=make(stage);
  assert.deepEqual(api.game.player.worldBounds,STATION_HULL,'stage '+stage);
  assert.deepEqual(api.game.traversal.bounds,STATION_HULL);
  assert.equal(typeof api.game.traversal.canWalk,'function');
 }
 const arch=createArchivesDefense({T,hero:'ghju',scene:new T.Scene(),stationFlags:ALL_OPEN});
 assert.deepEqual(arch.game.player.worldBounds,STATION_HULL);
});

test('les murs des autres secteurs restent de vrais obstacles pour les tirs et les ennemis',()=>{
 for(const stage of [8,10,12,15,20,25]){
  const api=make(stage),own=api.game.obstacles;
  assert.ok(own.length>=Object.values(FIELD_SECTORS).reduce((n,f)=>n+(f.props?.length||0)+(f.walls?.length||0),0)*.9,'obstacles de tous les secteurs, stage '+stage);
 }
 const own=[{x:1,z:1,hx:1,hz:1}];
 assert.ok(neighbourObstacles(own,10).length>100);
});

test('un ennemi suit le joueur hors de son secteur, sans entrer dans la caserne',()=>{
 const api=make(10),p={x:28,z:-44.6,yaw:Math.PI,jumpY:0};
 api.start();
 const aim=aimAt(p,{x:28,z:-60});
 let left=0,bad=0;
 for(let i=0;i<60*12;i++){
  api.game.time=i/60;api.update(p,1/60,false,aim);
  for(const e of api.game.enemies){
   if(!inside(FIELD_SECTORS[10].bounds,e.x,e.z))left++;
   if(isM01StationSafe(e))bad++;
   if(e.form!=='probe'&&!canOccupy(e.x,e.z,.12,...ALL_OPEN())&&!inside(FIELD_SECTORS[10].bounds,e.x,e.z))bad++;
  }
 }
 assert.ok(api.game.enemies.length>0,'des ennemis existent');
 assert.ok(left>0,'au moins un ennemi sort de l\'annexe pour suivre le joueur');
 assert.equal(bad,0,'jamais dans la zone sûre ni hors du terrain praticable');
});

const dummy=(api,x,z)=>{const e=api.game.makeEnemy('stalker',{x,z,id:777,yaw:0});Object.assign(e,{hp:1e6,maxHp:1e6,awareness:'patrol',defense:{x,z,role:'hold',facing:0}});api.game.enemies=[e];return e;};

test('une balle tirée depuis la rue traverse la limite de l\'annexe et touche l\'ennemi',()=>{
 const api=make(10),p={x:28,z:-44.6,yaw:Math.PI,jumpY:0};
 api.start();api.game.time=0;api.update(p,1/60,false,aimAt(p,{x:28,z:-60}));
 const e=dummy(api,28,-58.5),before=e.hp;let crossed=false;
 for(let i=0;i<120;i++){
  api.game.time=i/60;api.update(p,1/60,true,aimAt(p,e));
  if(api.game.bullets.some(b=>b.z<FIELD_SECTORS[10].bounds.maxZ))crossed=true;
 }
 assert.ok(crossed,'une balle existe encore au-delà du bord du secteur');
 assert.ok(e.hp<before,'l\'ennemi est touché');
});

test('une balle n\'est arrêtée que par un vrai obstacle : un mur plein la stoppe',()=>{
 const api=make(10),pw={x:22.9,z:-44.6,yaw:Math.PI,jumpY:0};
 api.start();api.game.time=0;api.update(pw,1/60,false,aimAt(pw,{x:22.9,z:-60}));
 const e=dummy(api,22.9,-58.5),before=e.hp;
 // La paroi pleine de l'annexe (x 22,9 ; z -53) est entre le tireur et la cible : aucun dégât.
 for(let i=0;i<90;i++){api.game.time=i/60;api.update(pw,1/60,true,aimAt(pw,e));}
 assert.equal(e.hp,before,'le mur de l\'annexe arrête le tir');
});

test('tous les secteurs : les ennemis naissent hors des obstacles voisins et restent dans la caserne',async()=>{
 const {fieldRoster}=await import('../dist/m01bis-field-data.js');
 const {solidCollider,footprintContains}=await import('../dist/world-collision.js');
 for(const stage of Object.keys(FIELD_SECTORS).map(Number)){
  const api=make(stage),f=FIELD_SECTORS[stage],ownKeys=new Set();
  for(const site of fieldRoster(stage)){
   if(!Number.isFinite(site.x))continue;
   const clash=api.game.obstacles.filter(o=>solidCollider(o)&&!o.walkableSurface&&(o.height||0)>.9&&footprintContains(o,site.x,site.z,.3));
   assert.equal(clash.length,0,'stage '+stage+' : '+site.form+' né dans un obstacle ('+site.x+', '+site.z+')');
  }
  const p={x:f.start[0],z:f.start[1],yaw:Math.PI,jumpY:0};
  api.start();
  for(let i=0;i<60*8;i++){api.game.time=i/60;api.update(p,1/60,false,()=>({origin:{x:p.x,y:1.45,z:p.z},direction:{x:0,y:0,z:-1}}));}
  for(const e of api.game.enemies){
   assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.z),'stage '+stage+' position finie');
   assert.ok(inside(STATION_HULL,e.x,e.z),'stage '+stage+' reste dans l\'enceinte');
   assert.ok(!isM01StationSafe(e),'stage '+stage+' jamais dans la zone sûre');
  }
 }
});
