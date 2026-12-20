import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createFoundryVigie} from '../dist/m06-foundry-vigie.js';

const source=readFileSync(new URL('../dist/niveau6.js',import.meta.url),'utf8');

test('third-person Suit 6 lock and shot share a ray; ordinary shots and XR stay independent',()=>{
 const code=source.slice(source.indexOf(' let lockAim=null;'),source.indexOf(' if(game.ammo[game.weaponIndex]<ammoBefore)'));
 const trace=new Function('view','game','xr','firing','mouseAim','touch','controls','xc','dt','aimRay','suitLock','camera','suitLockRay','canvas','activeCampaignEnemies',code);
 for(const [view,level,firing,aim,charge,xr,want] of [
  ['third',6,true,true,0,null,1],['third',6,false,true,0,null,1],['third',6,false,true,.2,null,1],
  ['third',5,true,true,0,null,1],['third',5,false,true,0,null,0],['fps',6,true,true,0,null,1],
  ['third',6,true,true,0,{active:true},1]
 ]){
  let rays=0,last=null; const game={suitStats:{level},weapon:{},ammo:[6],weaponIndex:0,charge,reloadRemaining:0};
  const aimRay=()=>{rays++;return {origin:new T.Vector3(1,2,3),direction:new T.Vector3(0,0,-1)};};
  const suitLock={update:({origin,direction})=>{last={origin,direction};},clear(){},fire(g,held,dt,origin,direction){
   if(view==='third'&&level===6&&!xr?.active&&aim){assert.equal(origin,last.origin);assert.equal(direction,last.direction);}
   assert.equal(g,game);assert.equal(held,firing);
  }};
  trace(view,game,xr,firing,aim,{}, {},null,.016,aimRay,suitLock,new T.PerspectiveCamera(),new T.Vector3(),null,()=>[]);
  assert.equal(rays,want);
 }
 const hands=[];
 trace('third',{weapon:{dual:true},ammo:[6],weaponIndex:0,triggerHand:(hand,pressed)=>hands.push([hand,pressed])},
  {active:true,aim:()=>({origin:new T.Vector3(),direction:new T.Vector3(0,0,-1)})},true,true,{}, {},{fire:true,leftFire:false},.016,()=>assert.fail('dual XR must use each hand'),{clear(){}},null,null,null,()=>[]);
 assert.deepEqual(hands,[['right',true],['left',false]]);
});

test('the actual foundry Vigie retains foreground-occlusion priority',()=>{
 const game=new ArenaGame([],()=>.5), scene=new T.Scene(), camera=new T.PerspectiveCamera();
 game.reset('ghju');
 const vigie=createFoundryVigie(T,scene);
 Object.assign(game.player,{x:45.7,z:56.7,elevation:0});
 vigie.update(game,'chaine',[]);
 camera.position.set(45.7,1.61,56.7);
 camera.lookAt(50,3.34,59.78);camera.updateMatrixWorld();
 const gun=new T.Group(),flash=new T.Object3D();gun.add(flash);
 flash.position.copy(camera.position).add(new T.Vector3(.13,-.09,.22));gun.userData.flash=flash;
 const origin=flash.getWorldPosition(new T.Vector3()),dir=new T.Vector3();camera.getWorldDirection(dir);
 const far=camera.position.clone().addScaledVector(dir,220);
 const sensor=vigie.hitbox(camera.position,far,1);assert(sensor);
 const code=source.slice(source.indexOf('function aimRay(){'),source.indexOf('// ---------- Rendering of the simulation'));
 const cast=new Function('T','xr','camera','collisions','shotIntersection','traceEnemyHit','game','activeCampaignEnemies','foundryVigie','view','playerRig','weapon','readTpsMuzzle',code+'return aimRay();');
 for(const walls of [[],[sensor.t*.5],[sensor.t*1.1]]){
  const ray=cast(T,null,camera,walls,(_a,_b,t)=>t,()=>null,game,g=>g.enemies,vigie,'fps',null,gun,()=>false);
  const target=camera.position.clone().lerp(far,Math.min(sensor.t,...walls));
  assert.deepEqual(ray.origin.toArray(),origin.toArray());
  assert.deepEqual(ray.direction.toArray(),target.sub(origin).normalize().toArray());
 }
 vigie.dispose();
});
