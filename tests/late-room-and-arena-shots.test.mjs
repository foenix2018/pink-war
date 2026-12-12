import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createFortifiedArena} from '../dist/arena-fortress.js';
import {ARENA_COMBAT_LAYOUT} from '../dist/arena-combat-layout.js';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {planM14Furniture,furnitureParts} from '../dist/m14-room-props.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {traceShotCollider,segmentBox} from '../dist/world-collision.js';

// N17 : les neuf secteurs sont reconstruits d'après la planche (zones Blender) : plus aucun meuble de salle générique.
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const stripped=({shotParts,shotBounds,ballistic,...move})=>move;
for(const [chapter,expected] of [[14,14],[15,44],[16,22],[17,0],[18,16],[19,17],[20,13]])test(`N${chapter} uses the authored parts and real opening for every selected late-room fixture`,async()=>{
 const L=await import(`../dist/m${chapter}-layout.js`),special=chapter===15?await import('../dist/m15-spaces.js'):null;
 const plan=special?special.spacePlan():L.chapterSpaces(),all=special?special.spaceCollisions():L.buildCollisions();
 const list=chapter===14?planM14Furniture(plan):planLateRooms(plan,chapter);
 assert.equal(list.length,expected);
 const legacy=chapterSpaceCollisions(plan);
 let gaps=0;
 for(const f of list){
  const rs=all.filter(o=>o.id?.startsWith(f.id+'-part-')),old=legacy.filter(o=>o.id?.startsWith(f.id+'-part-'));
  assert.deepEqual(rs.map(stripped),old);
  const c=rs.find(o=>o.shotParts);assert.ok(c,f.id);
  assert.equal(c.shotParts.length,furnitureParts(f).length);
  for(const p of c.shotParts){
   assert.ok(p.axes.flat().every(Number.isFinite));
   assert.ok(Math.abs(dot(p.axes[0],p.axes[2]))<1e-8);
   assert.ok(traceShotCollider({x:p.x,y:p.y,z:p.z-1.6},{x:p.x,y:p.y,z:p.z+1.6},c));
  }
  const along=[Math.sin(f.face),0,Math.cos(f.face)],across=[along[2],0,-along[0]];
  for(const u of [-.30,-.20,0,.20,.30])for(const y of [.2,.31,.40,.52,.62,.75]){
   const ray=[-.56,.56].map(w=>({x:f.x+across[0]*u*f.front+along[0]*w*f.depth,y:f.y+y*f.renderHeight,z:f.z+across[2]*u*f.front+along[2]*w*f.depth}));
   if(old.some(o=>segmentBox(...ray,o)!==null)&&!traceShotCollider(...ray,c))gaps++;
  }
 }
 assert.ok(list.length===0||gaps>0,'there are measured false-cover gaps, not just renamed volumes');
});

test('the ten arena equipment covers follow the visible pieces and preserve movement limits',()=>{
 const scene=new T.Scene(),obstacles=[],world=createFortifiedArena(T,scene,obstacles,[],{quality:'low'});
 try{
  const c=obstacles.filter(o=>o.kind==='arena-combat-cover');
  assert.equal(c.length,10);
  assert.equal(c.filter(o=>o.shotParts.length>2).length,10);
  for(const o of c)assert.deepEqual(stripped(o),ARENA_COMBAT_LAYOUT.find(p=>p.id===o.id));
  const p=c.find(o=>o.role==='pylon'),line=dx=>[-1.3,1.3].map(z=>({x:p.x+dx,y:2.5,z:p.z+z}));
  assert.ok(segmentBox(...line(.70),p)!==null);
  assert.equal(traceShotCollider(...line(.70),p),null);
  assert.ok(traceShotCollider(...line(0),p));
  const g=new ArenaGame([p],()=>.5);g.nextWave=Infinity;g.toSpawn=0;
  g.bullets.push({id:990,x:p.x+.70,y:2.5,z:p.z-1.3,vx:0,vy:0,vz:100,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.029,{});assert.equal(g.bullets.length,1);
  const actor={x:p.x+.70,z:p.z-1.5,elevation:0};
  moveInArena(actor,0,3,.55,[p]);assert.ok(actor.z<p.z-1.4);
 }finally{world.disposeTextures?.();}
});
