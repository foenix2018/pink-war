import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createSuit6TargetLock} from '../dist/suit6-target-lock.js';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';

const foe=(degrees,id='foe')=>({id,x:10*Math.tan(degrees*Math.PI/180),z:-10,hp:100,aimHeight:1.55});
function harness(candidates,options={}){
 const camera=new T.PerspectiveCamera(60,1.3,.06,80);camera.position.y=1.55;camera.updateMatrixWorld();
 const direction=new T.Vector3(0,0,-1),game={state:'playing',suitStats:{level:6},enemies:candidates,obstacles:[],ammo:12};
 const lock=createSuit6TargetLock(T,{document:null,traceEnemyHit,...options});
 return {camera,game,direction,lock,update:enabled=>lock.update({game,camera,origin:camera.position,direction,enabled})};
}

test('requires equipped Tenue 6; 25° is the full angle; disabled rounds stay manual',()=>{
 const outside=foe(13,'outside'),inside=foe(12,'inside');
 const t=harness([outside]);assert.equal(t.update(),null);
 t.game.enemies=[inside,outside];t.game.suitStats.level=5;assert.equal(t.update(),null);
 t.game.suitStats.level=6;assert.equal(t.update(),inside);
 assert.equal(t.update(false),null);
 assert.equal(t.lock.directionFor(t.camera.position,t.direction),t.direction);
 assert.equal(harness([outside],{fullAngle:30}).update(),outside);
});

test('one stable lock; losing the target to death or a rotated collider unlocks',()=>{
 const a=foe(8,'a'),b=foe(0,'b');const t=harness([a]);assert.equal(t.update(),a);
 t.game.enemies.push(b);assert.equal(t.update(),a);
 a.hp=0;assert.equal(t.update(),b);
 t.game.obstacles=[{x:0,z:-5,hx:1.1,hz:.2,y:0,height:3,collisionYaw:.36}];
 assert.equal(t.lock.directionFor(t.camera.position,t.direction),t.direction);
 assert.equal(t.lock.target,null);assert.equal(t.update(),null);
});

test('assist corrects only the requested shot, never the camera or ammo',()=>{
 const a=foe(11);const t=harness([a]);const before=t.camera.quaternion.clone();
 assert.equal(t.update(),a);
 const ray=t.lock.directionFor(t.camera.position,t.direction);
 const end=t.camera.position.clone().addScaledVector(ray,15);
 assert.ok(traceEnemyHit(t.camera.position,end,a));assert.ok(ray.x>.12);
 assert.ok(t.camera.quaternion.equals(before));assert.equal(t.game.ammo,12);
 const g=new ArenaGame([],()=>.96,null,'ghju');g.suitStats={level:6};g.suit6CentralRay=true;
 g.player.x=0;g.player.z=0;
 const ammo=g.ammo[g.weaponIndex];g.trigger(false,.02,t.camera.position,ray);assert.equal(g.ammo[g.weaponIndex],ammo);
 g.trigger(true,.02,t.camera.position,ray);assert.equal(g.ammo[g.weaponIndex],ammo-1);
 const unit=new T.Vector3(g.bullets[0].vx,g.bullets[0].vy,g.bullets[0].vz).normalize();
 assert.ok(unit.distanceTo(ray)<1e-10);
});

test('campaign finales use the equipped suit and never place the cue in the farewell or silence',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const n of [17,18,19,20]){
  const s=readFileSync(new URL('../dist/niveau'+n+'.js',import.meta.url),'utf8');
  assert.match(s,/game.suitStats\?\.level===6/);
  assert.match(s,/suitLock\.fire\(game,firing,dt,/);
  if(n===20){assert.match(s,/game.suitStats\?\.level===6&&!mission.inSilence/);assert.match(s,/mission\?\.farewell.active\)suitLock.clear/);}
 }
});

test('the first actual laser follows a strafing target after the aim button is released',()=>{
 const target={...foe(6,'mobile'),z:-20,x:2.1,hp:500,hitRadius:.33,stepCustom(_g,dt){this.x+=dt*4.8;}};
 const t=harness([target]),g=new ArenaGame([],()=>.5,null,'ghju');
 g.suitStats={level:6};g.nextWave=Infinity;g.player.x=0;g.player.z=0;g.enemies=[target];
 const update=()=>t.lock.update({game:g,camera:t.camera,origin:t.camera.position,direction:t.direction});
 assert.equal(update(),target);
 const ammo=g.ammo[g.weaponIndex];
 t.lock.fire(g,false,.016,t.camera.position,t.direction);
 assert.equal(g.ammo[g.weaponIndex],ammo);
 t.lock.fire(g,true,.016,t.camera.position,t.direction);
 assert.equal(g.ammo[g.weaponIndex],ammo-1);
 assert.ok(g.bullets[0].suit6Guide);
 const old=g.bullets[0].vx;
 t.lock.clear();
 for(let i=0;i<60&&g.bullets.length;i++){
  g.step(.012,{});
  if(i===2)assert.ok(g.bullets[0].vx>old,'the beam steers after leaving the muzzle');
 }
 assert.ok(target.hp<500,'the engine resolved a real hit on the moving target');
 assert.equal(g.suit6Guide,null);
});

test('a moving target cannot pull the beam around cover or transfer lock to another robot',()=>{
 const target={...foe(0,'occluded'),z:-20,hp:500,hitRadius:.35,stepCustom(){this.x=2;}};
 const alternate={...foe(10,'other'),z:-21,hp:500,stepCustom(){}};
 const t=harness([target,alternate]),g=new ArenaGame([],()=>.5,null,'ghju');
 g.suitStats={level:6};g.nextWave=Infinity;g.player.x=0;g.player.z=0;g.enemies=[target,alternate];
 assert.equal(t.lock.update({game:g,camera:t.camera,origin:t.camera.position,direction:t.direction}),target);
 t.lock.fire(g,true,.016,t.camera.position,t.direction);
 const b=g.bullets[0];
 g.replaceObstacles([{x:1,z:-8,hx:3,hz:.1,y:0,height:3}]);
 g.step(.012,{});
 assert.equal(b.suit6Guide,null);
 for(let i=0;i<60&&g.bullets.length;i++)g.step(.012,{});
 assert.equal(target.hp,500);assert.equal(alternate.hp,500);
 assert.ok(g.drainEvents().some(e=>e.type==='impact'));
});

test('an active Citadel REC-04 exposes a real mission hitbox to the same lock',async()=>{
 const {createFrontCombat}=await import('../dist/m19bis-front-combat.js');
 const t=harness([]),c=createFrontCombat();
 const game={...t.game,time:0,player:{x:0,z:-115,elevation:0},blocked:()=>false};
 c.tick(game,true);
 const scout=c.lockTargets()[0];
 t.camera.position.set(scout.x,scout.elevation+scout.aimHeight,scout.z+11);
 const update=()=>t.lock.update({game,camera:t.camera,origin:t.camera.position,direction:t.direction,enemies:c.lockTargets()});
 assert.equal(update(),scout);
 const heading=t.lock.directionFor(t.camera.position,t.direction);
 const to=t.camera.position.clone().addScaledVector(heading,18);
 assert.equal(c.hitbox(t.camera.position,to,1).id,scout.id);
 c.reset(true);assert.equal(update(),null);
});

test('every canonical playable campaign chapter wires the equipped-suit lock',async()=>{
 const {readFileSync}=await import('node:fs');
 for(let n=1;n<=20;n++){
  const name={1:'m01bis-play',2:'m02bis-play',5:'ligne9'}[n]||'niveau'+n;
  const source=readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
  assert.match(source,/createSuit6TargetLock/,name);
  assert.match(source,/suitLock\.fire|resolveShot/,name);
 }
});

test('the red square does not select a robot hidden behind another one',()=>{
 const behind={...foe(0,'rear'),z:-15,hitRadius:.45};
 const inFront={...foe(0,'front'),x:.24,z:-10,hitRadius:.6};
 const t=harness([behind,inFront]);
 assert.equal(t.update(),inFront);
 inFront.x=4;
 assert.equal(t.update(),behind);
});
