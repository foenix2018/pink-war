import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {buildSablesHub} from '../dist/m21-hub.js';
import {m21SpiralPoint} from '../dist/m21-spiral.js';
import {sablesAscentBand,createSablesAscent,chooseSablesAscentSite} from '../dist/m21-ascent.js';
import {PROBE,updateProbe} from '../dist/aerial-probes.js';
import {solidCollider,footprintContains,bodyOverlapsHeight,segmentBox} from '../dist/world-collision.js';

test('launches are gated by actual landing height, have a finite stock and respect memory and caps',()=>{
 const encounter=createSablesAscent(true),calls=[];
 const doTick=(time,band,active=0,total=0)=>encounter.tick({band,time,active,total,limit:9,spawn:(b,s)=>{calls.push([b,s]);return true;}});
 assert.equal(sablesAscentBand({x:0,z:46,elevation:15}),0);
 assert.equal(sablesAscentBand({...m21SpiralPoint(0),elevation:3.65}),1);
 assert.equal(sablesAscentBand({...m21SpiralPoint(3),elevation:14.6}),4);
 assert.equal(doTick(0,0),false);
 assert.equal(doTick(1,1),false);assert.equal(doTick(1.38,1),true);
 assert.equal(doTick(4,1,2),false);assert.equal(doTick(4,1,0,9),false);
 assert.equal(doTick(4,1),true);
 assert.equal(doTick(7,1),true);assert.equal(doTick(11,1),false);
 assert.equal(doTick(12,2),false);assert.equal(doTick(12.4,2),true);
 assert.equal(doTick(18,1),false);
 assert.deepEqual(calls,[[1,0],[1,1],[1,2],[2,3]]);
});

test('each of the four elevated bands has free arrival lanes and fires real projectiles',()=>{
 const scene=new T.Scene(),hub=buildSablesHub(T,scene,{low:true});
 hub.setPower(true);hub.setRelay(true);hub.setDoor('service',true,true);
 const bounds={minX:-24,maxX:24,minZ:32,maxZ:72};
 const game=new ArenaGame([],()=>.37,{bounds,routes:[],lifts:[],
  height:(x,z,time,max)=>hub.floorAt(x,z,0,Number.isFinite(max)?max-.30:Infinity),
  surfaces:(x,z)=>hub.heights(x,z).map((height,i)=>({height,id:String(i)})),
  routeForSurface:()=>null,canWalk:(x,z,r,e)=>hub.canWalk(x,z,e),maxMoveStep:.32});
 const colliders=[...hub.solids,...hub.doorColliders()].map(o=>({...o,y:o.baseY||0}));
 game.replaceObstacles(colliders);game.invulnerable=1e6;game.wave=3;game.toSpawn=0;game.nextWave=Infinity;
 const canOccupy=(x,y,z)=>!colliders.some(b=>solidCollider(b)&&footprintContains(b,x,z,PROBE.radius)&&bodyOverlapsHeight({x,z,elevation:y,bodyHeight:PROBE.height},b));
 const isClear=(a,b)=>!game.blocked(a,b)&&!game.blocked(b,a);
 const fired=new Set();
 for(let i=0;i<4;i++){
  const route=Array.from({length:11},(_,sample)=>m21SpiralPoint(Math.min(3,i+sample*.08)));
  const shots=route.filter(pos=>sablesAscentBand({...pos,elevation:pos.y})===i+1).map(pos=>{
    const p={...pos,elevation:pos.y};return {p,site:chooseSablesAscentSite({p,serial:i,canOccupy,isClear})};
  }).filter(c=>c.site);
  assert.ok(shots.length>0,'no free sightline on band '+(i+1));
  assert.ok(shots.every(({p,site})=>Math.hypot(site.x-p.x,site.z-p.z)>=4.9&&site.y>=p.elevation+.8));
  const {p,site}=shots[Math.floor(shots.length/2)];
  Object.assign(game.player,p,{worldBounds:bounds,grounded:true,verticalSpeed:0,crouched:false});
  const e={id:100+i,x:site.x,z:site.z,elevation:site.y,homeHeight:site.y-PROBE.hover,hp:122,maxHp:122,aimHeight:.55,attackTimer:.43,
    homeX:site.x,homeZ:site.z,worldBounds:bounds,form:'probe',ranged:true,phase:.1,awareness:'search',
    lastKnownX:p.x,lastKnownZ:p.z,lastKnownHeight:p.elevation,alertedUntil:game.time+5,
    stepCustom:(g,dt)=>updateProbe(g,e,dt,segmentBox,false)};
  game.enemies=[e];
  for(let f=0;f<250;f++){game.step(1/60,{x:0,z:0});if(e.lastShotAt!=null){fired.add(i+1);break;}}
 }
 assert.deepEqual([...fired],[1,2,3,4]);
});

test('in a clear lane arrival checks only the highest-ranked candidate',()=>{
 const pos=m21SpiralPoint(1.13),p={...pos,elevation:pos.y};
 let volumes=0,rays=0;
 const point=chooseSablesAscentSite({p,serial:1,canOccupy:()=>{volumes++;return true;},isClear:()=>{rays++;return true;}});
 assert.ok(point);assert.equal(volumes,1);assert.equal(rays,1);
});
