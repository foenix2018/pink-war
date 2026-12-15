import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createPlayerCover,findPlayerCover,findFootprintCover} from '../dist/player-cover.js';
const wall={x:0,z:0,hx:3,hz:.24,height:2.6}, fixture=()=>({x:0,z:1.04,elevation:0,grounded:true,hp:100});
const options={dt:1/60,yaw:0,allow:true};
const near=(a,b,tol=.03)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
test('wall cover enters, stays on the correct side, slides, clamps before edge and leaves on pullback',()=>{
 const p=fixture(),cover=createPlayerCover(null),boxes=[wall];let yaw=0;
 const tick=i=>{
  const d=cover.step(p,boxes,{...options,yaw,...i});
  if(d){if(d.newYaw!=null)yaw=d.newYaw;moveInArena(p,d.vx/60,d.vz/60,.55,boxes);}
  return d;
 };
 tick();cover.press();assert.ok(tick());
 for(let i=0;i<80;i++)tick();
 assert.equal(cover.active,true);near(p.z,.875);
 assert.ok(Math.cos(cover.yaw(yaw))<-.9,'avatar faces away from the wall');
 const x0=p.x;for(let i=0;i<200;i++)tick({x:1});
 assert.ok(Math.abs(p.x-x0)>2);near(Math.abs(p.x),2.87);near(p.z,.875);
 for(let i=0;i<24;i++)tick({aim:true});assert.ok(cover.peek>.75);assert.equal(cover.active,true);
 for(let i=0;i<9;i++)tick({z:.86});
 assert.equal(cover.active,false);
});
test('toggle releases the same wall, disabled modes never attach, and an opened door invalidates cover',()=>{
 const p=fixture(),c=createPlayerCover(null),step=(b=[wall],o={})=>c.step(p,b,{...options,...o});
 step([wall],{allow:false});c.press();assert.equal(step([wall],{allow:false}),null);
 step();c.press();assert.ok(step());c.press();assert.equal(step(),null);
 step();c.press();assert.ok(step());assert.equal(step([]),null);
 step();c.press();assert.ok(step());assert.equal(step([wall],{jump:true}),null);
});
test('only suitable physical faces qualify, including rotated walls and low cover',()=>{
 assert.equal(findPlayerCover(fixture(),[{...wall,height:.35}],0),null);
 assert.equal(findPlayerCover(fixture(),[{...wall,walkableSurface:true}],0),null);
 assert.equal(findPlayerCover(fixture(),[{...wall,trigger:true}],0),null);
 const rot={...wall,collisionYaw:Math.PI/4,height:1.25},p={...fixture(),x:.72,z:.72};
 const f=findPlayerCover(p,[rot],0);
 assert.ok(f?.low);near(f.nx,Math.SQRT1_2);near(f.nz,Math.SQRT1_2);
 const legacy=(x,z,r)=>Math.abs(x)>2.0+r||Math.abs(z)>.26+r;
 assert.ok(findFootprintCover(fixture(),legacy,0));assert.equal(findFootprintCover(fixture(),()=>true,0),null);
});
test('cover is passed through ordinary physics without a teleport and keeps low stance',()=>{
 const w={...wall,height:1.24},g=new ArenaGame([w]);g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,fixture());
 g.step(.08,{x:1,z:-1,sprint:true,coverMove:{vx:1.3,vz:-4,low:true,bodyYaw:2}});
 assert.ok(g.player.x>.05&&g.player.x<.18);assert.ok(g.player.z>=.79-1e-6);
 assert.equal(g.player.crouched,true);assert.equal(g.movement.sprint,false);assert.equal(g.player.tpsCoverYaw,2);
 g.step(.016,{x:-1});assert.equal(g.player.tpsCoverYaw,null);
});
