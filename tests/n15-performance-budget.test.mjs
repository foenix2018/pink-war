import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m15-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {nyxLabCollision} from '../dist/m15-nyx-lab-spec.js';
import {nyxGeneratorCollisions} from '../dist/m15-nyx.js';
import {posteBox} from '../dist/m15-veille.js';
import {partnerGround,moveHeroPartner} from '../dist/hero-partner-navigation.js';
import {installN16CollisionBudget} from '../dist/n16-collision-budget.js';
import {batchN16StaticArt,installN16TightDrawCull} from '../dist/n16-render-optimization.js';
import {fixedM15Batch} from '../dist/n15-performance-budget.js';

const rng=(()=>{let s=654;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
test('N15 exact local query results preserve actual floors, ramps, doors, partner navigation, and the in-place NYX gate',()=>{
 const gate=nyxLabCollision(false).at(-1);
 const coll=open=>[...m15WorldCollisions({open:open?[L.ACCESS_DOOR.id]:[]}),...nyxLabCollision(true),...nyxGeneratorCollisions(),gate,posteBox()];
 const game=new ArenaGame(coll(false),()=>.5,L.createTraversal(),'ghju');
 const budget=installN16CollisionBudget(game),queries=[];
 for(const open of [false,true]){
  game.replaceObstacles(coll(open));budget.sync();
  const starts=[...L.INTERACTIONS,L.START,gate].filter(p=>Number.isFinite(p.x));
  for(let i=0;i<300;i++){
   const c=starts[i%starts.length],x=c.x+(rng()-.5)*8,z=c.z+(rng()-.5)*8,h=game.surfaceHeight(x,z,game.time,Infinity);
   queries.push({x,z,h:h+(i%3-1)*.15});
  }
  for(const gateOpen of [false,true,false]){
   const at=game.obstacles.indexOf(gate);
   if(gateOpen&&at>=0)game.obstacles.splice(at,1);
   if(!gateOpen&&at<0)game.obstacles.push(gate);
   // No explicit sync here: the live length/identity guard must see the in-place door change.
   for(const {x,z,h} of queries){
    const accelerated=game.groundHeight(x,z,h),fast=partnerGround(game,x,z,h);
    const get=game.localObstacleCandidates;delete game.localObstacleCandidates;
    const expected=game.groundHeight(x,z,h),slow=partnerGround(game,x,z,h);
    game.localObstacleCandidates=get;
    assert.equal(accelerated,expected);assert.deepEqual(fast,slow);
   }
   for(let i=0;i<80;i++){
    const {x,z,h}=queries[i],a={x,z,elevation:h,worldBounds:game.traversal.bounds},b={...a};
    const vx=(rng()-.5)*10,vz=(rng()-.5)*10,dt=.05;
    const fast=moveHeroPartner(game,a,vx,vz,dt),get=game.localObstacleCandidates;
    delete game.localObstacleCandidates;const slow=moveHeroPartner(game,b,vx,vz,dt);game.localObstacleCandidates=get;
    assert.equal(fast,slow);assert.deepEqual(a,b);
   }
  }
 }
 const stats=budget.stats();assert.ok(stats.candidates<stats.linear*.15,JSON.stringify(stats));budget.dispose();assert.equal(game.localObstacleCandidates,undefined);
 console.log('N15 exact collision narrow-phase shortlist:',stats);
});
test('N15 streaming atelier geometry and tagged fallbacks are excluded from render merge and tight-cull cache',()=>{
 const root=new T.Group(),m=new T.MeshStandardMaterial({color:0x778899}),g=new T.BoxGeometry(1,1,1);
 function add(name,x){
  const n=new T.InstancedMesh(g,m,1);n.name=name;n.matrixAutoUpdate=false;n.updateMatrix();
  n.setMatrixAt(0,new T.Matrix4().makeTranslation(x,0,-10));root.add(n);return n;
 }
 const a=add('box|dark|0|0|0',1),b=add('different|dark|0|0|0',3);
 const tagged=add('box|dark|0|0|0|atelier-alcove',5),rock=add('roc-0|dark|0|0|0',7);
 assert.equal(fixedM15Batch(tagged),false);assert.equal(fixedM15Batch(rock),false);
 const r=batchN16StaticArt(T,root,{eligible:fixedM15Batch,prefix:'N15'});
 assert.equal(r.stats().savedDraws,1);assert.equal(r.stats().instances,2);
 assert.equal(tagged.layers.mask,1);assert.equal(rock.layers.mask,1);assert.equal(a.layers.mask,0);assert.equal(b.layers.mask,0);
 const camera=new T.PerspectiveCamera(70,1,.1,100);camera.lookAt(0,0,-1);camera.updateMatrixWorld(true);
 const renderer={isWebGLRenderer:true,renderBufferDirect(){}};
 const tight=installN16TightDrawCull(T,renderer,root,camera,{eligible:fixedM15Batch});
 assert.equal(tight.stats().candidates,1);tight.dispose();r.dispose();assert.equal(a.layers.mask,1);
});

test('N15 terrain rendering tiles share every vertex buffer and preserve all triangles exactly',async()=>{
 const {tileM15Terrain}=await import('../dist/n15-performance-budget.js');
 const root=new T.Group(),material=new T.MeshStandardMaterial(),g=new T.PlaneGeometry(320,320,8,8);
 g.rotateX(-Math.PI/2);const mesh=new T.Mesh(g,material);mesh.name='Massif PINK / roche et névés sculptés';mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 const r=tileM15Terrain(T,root,{cell:80});
 assert.ok(r.tiles.length>1);assert.equal(r.stats().triangles,g.index.count/3);assert.equal(mesh.layers.mask,0);assert.equal(mesh.visible,true);
 const sig=indices=>{const out=[];for(let i=0;i<indices.length;i+=3)out.push(indices.slice(i,i+3).join(':'));return out.sort()};
 assert.deepEqual(sig([...g.index.array]),sig(r.tiles.flatMap(t=>[...t.geometry.index.array])));
 for(const t of r.tiles){
  for(const name of Object.keys(g.attributes))assert.equal(t.geometry.attributes[name],g.attributes[name]);
  assert.equal(t.material,material);assert.equal(t.userData.noCeilingCollision,true);assert.equal(t.castShadow,true);
  for(const i of t.geometry.index.array){const p=new T.Vector3().fromBufferAttribute(g.attributes.position,i);assert.ok(t.geometry.boundingBox.containsPoint(p));}
 }
 r.dispose();assert.equal(mesh.layers.mask,1);assert.equal(root.children.length,1);
});
