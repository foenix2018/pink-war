import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,DOORS} from '../dist/m08-layout.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {createWatchControls} from '../dist/m08-watch-stairs.js';
import {rainCabinCovers} from '../dist/m08-weatherproof.js';
import {segmentBox} from '../dist/world-collision.js';
const traversal=createTraversal();
const newGame=()=>new ArenaGame(buildCollisions({open:DOORS.map(d=>d.id)}),()=>.5,traversal);
function walk(game,x,z){
 const p=game.player,n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.06);
 for(let j=0,dx=(x-p.x)/n,dz=(z-p.z)/n;j<n;j++){
  moveInArena(p,dx,dz,.55,game.obstacles);game.settle(p,1/60,true);
 }
 assert(Math.hypot(p.x-x,p.z-z)<.065,`blocked at ${p.x},${p.z},y=${p.elevation} toward ${x},${z}`);
}
for(const a of QUAY_WATCH_ACCESS){
 test(a.id+' door, ladder ascent, cabin, descent, exit',()=>{
  const game=newGame(),c=createWatchControls(QUAY_WATCH_ACCESS),{door:d,ladder:l}=a,p=game.player;
  const tick=(n)=>{for(let k=0;k<n;k++)c.step(1/60,game);};
  Object.assign(p,{x:d.x-1.10,z:d.z,elevation:0});
  assert.equal(c.near(p).type,'door');
  const outside=p.x,blocked=()=>game.obstacles.some(b=>segmentBox({x:outside,y:1,z:d.z},{x:l.x,y:1,z:d.z},b)!==null);
  assert(blocked());
  assert(c.use(game));tick(34);assert(!blocked());
  walk(game,l.x,d.z);assert.equal(c.near(p).type,'up');
  assert(c.use(game));tick(90);assert(c.climbing&&p.elevation>1&&p.elevation<l.top-1);
  assert.equal(traversal.height(p.x,p.z),0,'opening must not have a solid floor');
  tick(300);assert(!c.climbing);assert(p.grounded&&Math.abs(p.elevation-l.top)<.001);
  assert.equal(c.near(p).type,'down');
  walk(game,l.x,l.step+.5);walk(game,l.x,l.step);
  assert(c.use(game));tick(90);assert(c.climbing&&p.elevation>1&&p.elevation<l.top-1);
  tick(300);assert(!c.climbing&&p.grounded&&p.elevation===0);
  walk(game,l.x,d.z);walk(game,outside,d.z);
  assert(c.use(game));tick(34);assert(blocked());
 });
 test(a.id+' roof blocks rain, closed glazing and guarded opening are solid',()=>{
  const {p,ladder:l}=a,game=newGame();
  assert(rainCabinCovers(game.obstacles,{}).some(r=>r.x1<p.x&&r.x2>p.x&&r.z1<p.z&&r.z2>p.z&&r.top>p.top));
  const midX=p.x-1.96,midZ=p.z-.62;
  Object.assign(game.player,{x:midX,z:midZ,elevation:l.top,grounded:true});
  for(let i=0;i<32;i++)moveInArena(game.player,.045,0,.55,game.obstacles);
  assert(game.player.x<a.hole.x1-.47,'hatch rail blocks side entry');
  assert(game.obstacles.some(b=>b.kind==='quay-watch-cabin-wall'&&segmentBox({x:p.x,y:l.top+1.6,z:p.z},{x:p.x,y:l.top+1.6,z:p.z-3},b)!==null));
 });
}

test('both ladders render neutral reflection-driven steel, with no coloured texture or emissive layer',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createWatchLadderMaterials,renderWatchStairs}=await import('../dist/m08-watch-stairs.js');
 const map=new T.Texture(),materials=createWatchLadderMaterials(T,map),root=new T.Group(),pieces=[];
 const other=new T.MeshStandardMaterial();
 const M=new Proxy({watchLadder:materials},{get:(m,k)=>m[k]||other});
 for(const type of ['rail','rung','fastener']){
  const m=materials[type];assert(m.isMeshStandardMaterial&&m.metalness>=.85&&m.envMap===map);
  assert(m.roughnessMap?.image.data.length>0&&m.emissive.getHex()===0&&!m.map);
 }
 assert(materials.rung.roughness<materials.rail.roughness);
 const view=renderWatchStairs(T,root,M,QUAY_WATCH_ACCESS,{low:true,piece:(...v)=>pieces.push(v),box(){}});
 const rungs=root.children.filter(m=>m.isInstancedMesh);
 assert(rungs.length===2&&rungs.every(o=>o.material===materials.rung&&o.count>20));
 assert(QUAY_WATCH_ACCESS.every(({ladder})=>pieces.some(([m,x,,z])=>m===materials.rail&&Math.abs(x-ladder.x)<.45&&z===ladder.rungs)));
 assert.equal(view.stats.ladders,2);
 view.dispose();materials.dispose();map.dispose();other.dispose();
});
