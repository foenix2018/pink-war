import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
const source=readFileSync(new URL('../dist/niveau11.js',import.meta.url),'utf8');

test('third person locks and shoots with the same ray; dual-hand XR is unchanged',()=>{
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

test('scenery marked non-ballistic does not block the ORDRE defense or replace a closer hit',()=>{
 const code=source.slice(source.indexOf('function aimRay(){'),source.indexOf('// ---------- Rendering of the simulation'));
 const cast=new Function('T','xr','camera','collisions','shotIntersection','traceEnemyHit','game','activeCampaignEnemies','ordreDefense','view','playerRig','weapon','readTpsMuzzle',code+'return aimRay();');
 const camera=new T.PerspectiveCamera();camera.position.set(1,2,3);camera.updateMatrixWorld();
 const gun=new T.Group(),flash=new T.Object3D();gun.add(flash);flash.position.set(.9,1.1,2.4);gun.userData.flash=flash;
 for(const [wall,enemy,prop] of [[[],[],null],[[.4,.15],[.19],null],[[.8,.7],[.19,.47],null],[[.4],[.16],.11],[[.4],[.16],.19]]){
  const guard={findHit:(a,b,near)=>prop!=null&&prop<near?{t:prop}:null};
  const boxes=[{t:.001,ballistic:false},...wall.map(t=>({t}))];
  const aim=cast(T,null,camera,boxes,(_a,_b,o)=>{assert.notEqual(o.ballistic,false);return o.t;},(_a,_b,t)=>({t}),{},()=>enemy,guard,'fps',null,gun,()=>false);
  const forward=new T.Vector3();camera.getWorldDirection(forward);
  const depth=Math.min(1,...wall,...enemy,...(prop==null?[]:[prop]));
  const far=camera.position.clone().addScaledVector(forward,220),target=depth===1?far:camera.position.clone().lerp(far,depth);
  const origin=flash.getWorldPosition(new T.Vector3());
  assert.deepEqual(aim.origin.toArray(),origin.toArray());assert.deepEqual(aim.direction.toArray(),target.sub(origin).normalize().toArray());
 }
});
