import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
const source=readFileSync(new URL('../dist/niveau8.js',import.meta.url),'utf8');

test('third person reuses the lock ray; ladders still block ordinary and two-handed XR fire',()=>{
 const code=source.slice(source.indexOf(' let lockAim=null;'),source.indexOf(' if(game.ammo[game.weaponIndex]<ammoBefore)'));
 const trace=new Function('view','game','xr','firing','mouseAim','touch','controls','xc','dt','aimRay','suitLock','camera','suitLockRay','canvas','activeCampaignEnemies','climbing',code);
 for(const [climbing,xr,expectedRay,expectedFire,expectedHands] of [[false,false,1,1,0],[true,false,1,0,0],[false,true,0,0,2],[true,true,0,0,0]]){
  let rays=0,fires=0,hands=0,locked;
  const game={suitStats:{level:6},weapon:{dual:xr},ammo:[6],weaponIndex:0,charge:1,reloadRemaining:0,triggerHand(){hands++;}};
  const newRay=()=>({origin:new T.Vector3(),direction:new T.Vector3(0,0,-1)});
  const aimRay=()=>{rays++;return newRay();};
  const lock={update:p=>{locked=p;},clear(){},fire(g,held,dt,origin,direction){fires++;assert.equal(origin,locked.origin);assert.equal(direction,locked.direction);}};
  trace('third',game,xr?{active:true,aim:newRay}:null,!climbing,true,{}, {},{fire:true,leftFire:true},.016,aimRay,lock,new T.PerspectiveCamera(),new T.Vector3(),null,()=>[],climbing);
  assert.deepEqual([rays,fires,hands],[expectedRay,expectedFire,expectedHands]);
 }
});
