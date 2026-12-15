import test from 'node:test';
import assert from 'node:assert/strict';
import {M02_ORDRE_STATIONS as posts,m02GuardReach,m02GuardWalkable} from '../dist/m02-ordre-guards.js';
import {towerBlocks,towerGround} from '../dist/m02bis-tower.js';
import {guardFall,guardShot,createGuardParts} from '../dist/m08-guard-neutralization.js';
import {findJanusShelter} from '../dist/m08-defender-posts.js';
import {segmentBox} from '../dist/world-collision.js';

const bounds=p=>towerBlocks(true,p.stages[0]>=18,p.stages[0]>=19);
test('five distinct N2 defense posts, no human placement in the civilian sector or during extraction',()=>{
 assert.equal(posts.length,5); assert.equal(new Set(posts.map(p=>p.id)).size,5);
 for(const p of posts){
  for(const n of [0,6,7,9,10,11,12,13,14,21,22])assert.equal(m02GuardReach(p,p,n),false);
  assert(m02GuardReach(p,p,p.stages[0]));
  assert(!m02GuardReach(p,{x:0,z:53},p.stages[0]));
  assert(!m02GuardReach(p,{x:p.x,z:p.z,elevation:0},p.stages[0]-1));
  assert(m02GuardReach(p,p,20)); // still guarding if the player backtracks
 }
});
test('N2 boots, full patrol legs and module/door approaches remain on playable, empty floor',()=>{
 for(const p of posts){
  let a=p;
  const obstacles=bounds(p);
  assert(towerGround(p.x,p.z,.32,true,p.stages[0]>=18,p.stages[0]>=19));
  for(const b of p.route){
   for(let i=0;i<=24;i++)assert(m02GuardWalkable({post:p,bounds:p.bounds},{x:a.x+(b.x-a.x)*i/24,z:a.z+(b.z-a.z)*i/24,y:0},{obstacles}),JSON.stringify({p:p.id,a,b,i}));
   a=b;
  }
 }
 const objective=[{x:0,z:-89.4},{x:-18.6,z:-86.4},{x:43,z:-84.6}];
 posts.forEach(p=>assert(p.route.every(v=>objective.every(o=>Math.hypot(v.x-o.x,v.z-o.z)>2.35))));
});
test('all posts can use a real nearby full-body cover without crossing solid props',()=>{
 for(const [index,p] of posts.entries()){
  const obstacles=bounds(p),plan={post:p,bounds:p.bounds};
  const exposedOrigins=[[[-6.0,-84.4],[-5.3,-86.5]],[[-20.5,-86],[-23.0,-86],[-20.5,-90]],[[30,-88.4],[32.1,-89.3],[36.7,-90.1]]][index]??[];
  let result;
  // Validate exposed approach directions on the shipped collision geometry,
  // not a fabricated infinite wall.
  const possible=exposedOrigins.concat(Array.from({length:48},(_,i)=>[p.x+5*Math.sin(i*Math.PI/24),p.z+5*Math.cos(i*Math.PI/24)]));
  for(const [x,z] of possible){
   if(!p.fallWalkable(x,z,.27))continue;
   const player={x,y:1.55,z,elevation:0};
   if(obstacles.some(o=>segmentBox(player,{x:p.x,y:1.46,z:p.z},o)!==null))continue;
   const ctx={player,obstacles};
   result=findJanusShelter(p,plan,[],ctx,player,{area:plan,walkable:v=>m02GuardWalkable(plan,v,ctx,true)});
   if(result)break;
  }
  assert(result,p.id);
 }
});
test('N2 guards use stable shot IDs, fall in playable bounds and award only one persistent module',()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 const parts=createGuardParts('ghju',storage,posts.map(p=>p.id));
 for(const [index,p] of posts.entries()){
  const q={...p,index};
  const hit=guardShot(q,{x:p.x-2,y:1.0,z:p.z},{x:p.x+2,y:1.0,z:p.z});
  assert.equal(hit.guardId,p.id);
  for(const r of [.16,.45,.82]){
   const f=guardFall(q,hit,{vx:1,vz:.45,power:.91},()=>r);
   assert.notEqual(f.kind,'accroupi',p.id);
   assert(p.fallWalkable(f.x+f.dx*f.span,f.z+f.dz*f.span,.22));
  }
  assert(parts.collect(p.id));assert(!parts.collect(p.id));
 }
 const janus=createGuardParts('ghju',storage);
 assert.equal(janus.total(),posts.length);assert(janus.collect('vigie-1'));
 assert.equal(createGuardParts('ghju',storage,posts.map(p=>p.id)).total(),posts.length+1);
 assert.equal(createGuardParts('lylu',storage,posts.map(p=>p.id)).total(),0);
});
