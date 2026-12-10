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
