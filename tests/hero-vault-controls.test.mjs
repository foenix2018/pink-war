import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {findPlayerMantle,stepPlayerMantle} from '../dist/player-mantle.js';
import * as L from '../dist/m17-layout.js';
import {MARKET_PROPS,MARKET_VAULT_STOCK,canOccupy} from '../dist/m02bis-world.js';
import {STATION_ROOM_ITEMS} from '../dist/m01bis-station-rooms-plan.js';

for(const hero of ['ghju','lylu'])for(const rate of [15,30,60])test('N17 actual barrier + ordinary forward input '+hero+' '+rate,()=>{
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
 g.configureWeaponAccess({mode:'campaign',level:17});g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:-153.13,z:122.4,elevation:12,grounded:true});
 const input=createPinkWarsInput(),keys=new Set(['KeyW']);
 let seen=false;
 for(let i=0;i<Math.round(rate*1.6);i++){
  const c=input.read(1/rate,keys,[],{focused:true});
  assert.equal(c.moveZ,-1);
  g.step(1/rate,{x:c.moveX,z:c.moveZ,yaw:Math.PI/2,jump:c.jump,jumpPressed:c.jumpPressed});
  if(g.player.mantle?.vault)seen=true;
  if(g.player.x<-154.9&&!g.player.mantle)break;
 }
 assert.equal(seen,true);assert.ok(g.player.x<-154.9&&g.player.grounded);
 assert.ok(Math.abs(g.player.elevation-12)<.00001);
});
test('N02 verified market prop has a safe far-side floor/approach',()=>{
 const b=MARKET_VAULT_STOCK[0],g={obstacles:MARKET_PROPS,playerCeiling:()=>Infinity};
 const p={x:b.x,z:b.z+b.hz+.33,elevation:0,grounded:true,worldBounds:{minX:-29.77,maxX:11.63,minZ:80.34,maxZ:97.74}};
 const landing=(x,z,r)=>canOccupy(x,z,true,r,true,true,true);
 p.mantle=findPlayerMantle(g,p,0,-1,{onlyVault:true,landingClear:landing,landingFloor:()=>0,standingRadius:.29});
 assert.equal(p.mantle?.vault,true);
 for(let i=0;i<70&&p.mantle;i++)stepPlayerMantle(g,p,1/60);
 assert.ok(p.z<b.z-b.hz-.24&&p.grounded);
});
test('N01 existing waiting bench dimensions support a narrow physical vault',()=>{
 const s=STATION_ROOM_ITEMS.find(x=>x.id==='waiting'),b={x:s.x,z:s.z,hx:s.w/2,hz:s.d/2,y:0,height:.91,mantle:true};
 const p={x:b.x,z:b.z+b.hz+.35,elevation:0,grounded:true};
 const g={obstacles:[b],playerCeiling:()=>Infinity};
 p.mantle=findPlayerMantle(g,p,0,-1,{onlyVault:true,landingFloor:()=>0,standingRadius:.32});
 assert.ok(p.mantle?.vault);
 for(let i=0;i<70&&p.mantle;i++)stepPlayerMantle(g,p,1/60);
 assert.ok(p.z<b.z-b.hz-.3&&p.grounded);
});
test('walls, ceilings and an unwalkable far side remain solid even with jump pressed',()=>{
 const wall={x:0,z:0,y:0,hx:2,hz:.22,height:1.10,kind:'wall',mantle:false},box={...wall,kind:'crate'};
 for(const test of [
  [wall,()=>Infinity,null],[box,(x,z,lo,hi)=>lo<2.1&&hi>=2.1?2.1:Infinity,null],[box,()=>Infinity,()=>false]
 ]){
  const [b,probe,landingClear]=test;
  const g=new ArenaGame([b],()=>.5),p=g.player;
  Object.assign(p,{x:0,z:.80,elevation:0,grounded:true});g.playerCeiling=probe;
  assert.equal(findPlayerMantle(g,p,0,-1,{landingClear}),null);
 }
});
test('N13 preserves manual climb but does not add automatic vaulting',()=>{
 const box={x:0,z:0,y:0,hx:1.6,hz:1,height:.9,kind:'crate'};
 const g=new ArenaGame([box],()=>.5);
 g.configureWeaponAccess({mode:'campaign',level:13});g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:0,z:1.53,elevation:0,grounded:true});
 for(let i=0;i<60;i++)g.step(1/60,{x:0,z:-1,yaw:0});
 assert.ok(!g.player.mantle);
 assert.ok(g.player.z>1);
 g.step(1/60,{x:0,z:-1,yaw:0,jump:true,jumpPressed:true});
 assert.ok(g.player.mantle);
 assert.equal(g.player.mantle.vault,false);
});
