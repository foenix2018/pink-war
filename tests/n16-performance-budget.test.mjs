import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {partnerGround,moveHeroPartner} from '../dist/hero-partner-navigation.js';
import {installN16CollisionBudget} from '../dist/n16-collision-budget.js';
import {batchN16StaticArt,singlePassN16Panes,installN16TightDrawCull} from '../dist/n16-render-optimization.js';
import {patrolAtlasFrame,patrolUsesAtlas} from '../dist/n16-patrol-impostors.js';

const rng=(()=>{let s=654;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
test('N16 broad phase gives identical ground and partner placement across real map, including the gate change',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');
 const budget=installN16CollisionBudget(game),queries=[];
 for(const gateOpen of [false,true]){
  game.replaceObstacles(L.buildCollisions({gateOpen}));budget.sync();
  const starts=[...L.INTERACTIONS,L.START].filter(p=>Number.isFinite(p.x));
  for(let i=0;i<320;i++){
   const c=starts[i%starts.length],x=c.x+(rng()-.5)*8,z=c.z+(rng()-.5)*8,h=game.surfaceHeight(x,z,game.time,Infinity);
   queries.push({x,z,h:h+(i%3-1)*.15});
  }
  for(const {x,z,h} of queries){
   const accelerated=game.groundHeight(x,z,h),fast=partnerGround(game,x,z,h);
   const get=game.localObstacleCandidates;delete game.localObstacleCandidates;
   const expected=game.groundHeight(x,z,h),slow=partnerGround(game,x,z,h);
   game.localObstacleCandidates=get;
   assert.equal(accelerated,expected);assert.deepEqual(fast,slow);
  }
  for(let i=0;i<100;i++){
   const {x,z,h}=queries[i],a={x,z,elevation:h,worldBounds:game.traversal.bounds},b={...a};
   const vx=(rng()-.5)*10,vz=(rng()-.5)*10,dt=.05;
   const fast=moveHeroPartner(game,a,vx,vz,dt),get=game.localObstacleCandidates;
   delete game.localObstacleCandidates;const slow=moveHeroPartner(game,b,vx,vz,dt);game.localObstacleCandidates=get;
   assert.equal(fast,slow);assert.deepEqual(a,b);
  }
 }
 const stats=budget.stats();assert.ok(stats.candidates<stats.linear*.15,JSON.stringify(stats));budget.dispose();assert.equal(game.localObstacleCandidates,undefined);
 console.log('N16 exact collision narrow-phase shortlist:',stats);
});
test('N16 static batching preserves all authored transforms, material, triangles, layer restore and collision authority',()=>{
 const root=new T.Group(),m=new T.MeshStandardMaterial({color:0x778899}),g=new T.BoxGeometry(1,1,1);
 function add(name,x){
  const n=new T.InstancedMesh(g,m,2);n.name=name;n.matrixAutoUpdate=false;
  n.setMatrixAt(0,new T.Matrix4().makeTranslation(x,0,0));n.setMatrixAt(1,new T.Matrix4().compose(new T.Vector3(x,0,2),new T.Quaternion(),new T.Vector3(2,.5,1)));
  n.updateMatrix();root.add(n);return n;
 }
 const a=add('box|dark|0|0|0',1),b=add('different|dark|0|0|0',3);const raw=[...a.instanceMatrix.array,...b.instanceMatrix.array];
 const r=batchN16StaticArt(T,root);assert.equal(r.stats().savedDraws,1);assert.equal(r.stats().instances,4);
 assert.equal(r.stats().triangles,48);assert.equal(r.copies.length,1);assert.equal(r.copies[0].material,m);
 assert.equal(r.copies[0].geometry.index.count/3,48);
 assert.equal(r.copies[0].userData.noCeilingCollision,true);assert.equal(a.visible,true);assert.equal(a.layers.mask,0);
 assert.deepEqual([...a.instanceMatrix.array,...b.instanceMatrix.array],raw);
 const orig=new T.Box3();a.computeBoundingBox();b.computeBoundingBox();orig.copy(a.boundingBox).union(b.boundingBox);
 assert.deepEqual(r.copies[0].geometry.boundingBox,orig);
 r.dispose();assert.equal(a.layers.mask,1);assert.equal(b.layers.mask,1);assert.equal(root.children.length,2);
});
test('N16 flat clear panes single pass, curved pod glass unchanged, restorable',()=>{
 const root=new T.Group(),flat=new T.MeshPhysicalMaterial({transparent:true,side:T.DoubleSide}),curved=new T.MeshPhysicalMaterial({transparent:true,side:T.DoubleSide});
 root.add(new T.Mesh(new T.PlaneGeometry(1,1),flat),new T.Mesh(new T.CylinderGeometry(1,1,2),curved));
 const r=singlePassN16Panes(T,root);assert.equal(flat.forceSinglePass,true);assert.equal(curved.forceSinglePass,false);r.dispose();assert.equal(flat.forceSinglePass,false);
});
test('N16 exact tight box rejects only main out-of-camera render calls, not shadow or inspection cameras',()=>{
 const root=new T.Group(),camera=new T.PerspectiveCamera(70,1,.1,100),other=camera.clone(),g=new T.BoxGeometry(1,1,1),m=new T.MeshStandardMaterial();
 camera.position.set(0,0,0);camera.lookAt(0,0,-1);camera.updateMatrixWorld(true);
 const n=new T.InstancedMesh(g,m,1);n.name='box|dark|0|0|0';n.matrixAutoUpdate=false;n.updateMatrix();n.setMatrixAt(0,new T.Matrix4().makeTranslation(15,0,-2));root.add(n);
 const calls=[],renderer={isWebGLRenderer:true,renderBufferDirect(...args){calls.push(args);}};
 const guard=installN16TightDrawCull(T,renderer,root,camera);guard.begin();
 renderer.renderBufferDirect(camera,root,g,m,n,null);renderer.renderBufferDirect(other,root,g,m,n,null);
 assert.equal(calls.length,1);assert.equal(guard.stats().skipped,1);guard.begin(false);renderer.renderBufferDirect(camera,root,g,m,n,null);assert.equal(calls.length,2);
 guard.dispose();
});
test('N16 Blender atlas only for distant small projected S19, full detail at close range and on zoom',()=>{
 assert.deepEqual(patrolAtlasFrame(0,0,1),{row:2,col:0});
 assert.deepEqual(patrolAtlasFrame(1,0,0),{row:2,col:3});
 assert.equal(patrolAtlasFrame(0,-2,1).row,0);
 assert.equal(patrolUsesAtlas(10),true);assert.equal(patrolUsesAtlas(12),false);assert.equal(patrolUsesAtlas(12,true),true);
 assert.equal(patrolUsesAtlas(20,true),false);assert.equal(patrolUsesAtlas(Infinity),false);
});
