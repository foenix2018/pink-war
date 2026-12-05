import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {REFUGE_CAMP,refugeShellColliders} from '../dist/m12-refuge-shell-plan.js';
import {midChapterSpaces,buildCollisions} from '../dist/m12-layout.js';
import {civilBuildingColliders,civilBuildingParts,civilLocalToWorld} from '../dist/rigid-civil-buildings.js';
import {segmentBox,traceShotCollider} from '../dist/world-collision.js';

const xyz=([x,y,z])=>({x,y,z});
const sitePoint=(s,u,y,v)=>xyz(civilLocalToWorld(s,u,y,v));
const camp=refugeShellColliders(),old=civilBuildingColliders(REFUGE_CAMP);
const oldMove=({shotBounds,shotParts,...c})=>c;
test('three shelter cots trace the redrawn legs and beds while retaining their movement bodies',()=>{
 let count=0;
 for(const s of REFUGE_CAMP)for(const f of civilBuildingParts(s).parts.filter(p=>p.id.startsWith('cot-base-'))){
  const id='civil-'+s.id+'/'+f.id,c=camp.find(o=>o.id===id),before=old.find(o=>o.id===id);
  assert.deepEqual(oldMove(c),before);
  const line=(y,v=0)=>[-.49,.49].map(u=>sitePoint(s,f.u+u,y,f.v+v));
  assert.ok(segmentBox(...line(.30),before));
  assert.equal(traceShotCollider(...line(.30),c),null);
  assert.equal(traceShotCollider(...line(.30).reverse(),c),null);
  assert.ok(traceShotCollider(...line(.29,f.d*.366),c),'leg');
  assert.ok(traceShotCollider(...line(.52),c),'bed frame');
  assert.ok(traceShotCollider(...line(.63),c),'mattress');
  const [a,b]=line(.3),player={x:a.x,z:a.z,elevation:s.y,worldBounds:{min:-200,max:200}};
  // Approach starts farther out than body padding.
  player.x-=.8;moveInArena(player,b.x-a.x+.8,0,.38,[c]);assert.ok(player.x<c.x);
  count++;
 }
 assert.equal(count,3);
});

test('the rotated supply rack has an empty niche but still stops shots on the back, board, side and box',()=>{
 const s=REFUGE_CAMP.find(s=>s.profile==='logistics'),f=civilBuildingParts(s).parts.find(o=>o.id==='rack-body');
 assert.equal(s.heading,1);
 const id='civil-'+s.id+'/'+f.id,c=camp.find(o=>o.id===id);
 assert.deepEqual(oldMove(c),old.find(o=>o.id===id));
 const point=(u,y,v)=>sitePoint(s,f.u+u,y,f.v+v);
 const a=point(0,.71,.42),b=point(0,.71,-.1),end=point(0,.71,-.36);
 assert.ok(segmentBox(a,b,c),'former full box');
 assert.equal(traceShotCollider(a,b,c),null,'traverse the air in the niche');
 const backing=traceShotCollider(a,end,c);
 assert.ok(backing&&backing.t>.75,'empty niche ends at the physical back');
 assert.ok(traceShotCollider(point(0,.94,.42),point(0,.94,-.10),c),'shelf board stops shots');
 assert.ok(traceShotCollider(point(f.w*.5-.022,.72,.42),point(f.w*.5-.022,.72,-.10),c),'side post stops shots');
 assert.ok(traceShotCollider(point(-.73,.46,.42),point(-.73,.46,-.10),c),'supply case stops shots');
});

test('annex cot clears the former oversized supports but still stops a game shot on its actual frame',()=>{
 const f=midChapterSpaces().furniture.find(o=>o.kind==='medical');
 const parts=buildCollisions().filter(o=>o.id?.startsWith(f.id+'-part-'));
 assert.equal(parts.filter(p=>p.shotParts).length,1);
 const shot=(dx,y)=>{
  const g=new ArenaGame(parts,()=>.5,{routes:[],lifts:[],height:()=>f.y,surfaces:()=>[],bounds:{min:-200,max:200}});
  g.nextWave=Infinity;g.toSpawn=0;
  g.bullets.push({id:900,x:f.x+dx,y:f.y+y,z:f.z-1.17,vx:0,vy:0,vz:78,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.032,{});
  return {passed:g.bullets.length===1,impact:g.drainEvents().find(e=>e.type==='impact')};
 };
 assert.equal(shot(0,.3).passed,true);
 assert.equal(shot(.29,.30).impact?.surface,'metal');
 assert.equal(shot(0,.52).impact?.surface,'metal');
});
