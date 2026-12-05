import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {sightPoint} from '../dist/sight-line.js';
import {shotIntersection,segmentBox} from '../dist/world-collision.js';
import {detailedRailShots} from '../dist/infrastructure-shot-collisions.js';
import {muzzleBeforeCover} from '../dist/m02-physical-layout.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
import {TRAINING_BARRIER,ShootingRangeGame} from '../dist/shooting-range.js';

test('FPS reticle and legacy N02 muzzle use the same gap and the same visible bar as bullets',()=>{
 const [rail]=detailedRailShots([-4,0,0],[4,0,0],[{kind:'rail',x:0,z:0,y:0,hx:4,hz:.12,height:1.3}]);
 const f=new T.Vector3(0,0,-1);
 const pos=y=>new T.Vector3(1,y,1);
 assert.ok(segmentBox(pos(.8),{x:1,y:.8,z:-1},rail)!==null);
 assert.equal(shotIntersection(pos(.8),{x:1,y:.8,z:-1},rail),null);
 assert.equal(sightPoint(T,pos(.8),f,{obstacles:[rail],range:4}).z,-3);
 const hit=sightPoint(T,pos(.58),f,{obstacles:[rail],range:4});
 assert.ok(hit.z>0&&hit.z<.05);
 const player={x:1,z:1,crouched:true},muzzle={x:1,y:.8,z:-1};
 assert.deepEqual(muzzleBeforeCover(player,muzzle,[rail]),muzzle);
 const wall={x:1,z:0,y:0,hx:1,hz:.12,height:3};
 assert.ok(muzzleBeforeCover(player,muzzle,[wall]).z>.1);
});

test('the actual range safety rail accepts a shot below the upper bar but blocks player progress and hits on the bar',()=>{
 const scene=new T.Scene(),art=createShootingRangeArt(T,scene,{low:true});
 try {
  const c=art.obstacles.find(o=>o.id==='range-safety-rail'),z=TRAINING_BARRIER.z;
  const line=(y,x=0)=>[{x,y,z:z+1},{x,y,z:z-1}];
  assert.ok(segmentBox(...line(.60),c)!==null);
  assert.equal(shotIntersection(...line(.60),c),null);
  assert.ok(shotIntersection(...line(1.015),c)!==null);
  assert.ok(shotIntersection(...line(.60,-12),c)!==null);
  const simulate=h=>{
   const g=new ShootingRangeGame([c],()=>.5);
   g.trainingActive=true;
   g.targets=[{id:101,x:0,y:h,z:12,kind:'fixed-near',speed:0,phase:0,range:0,radius:.8,born:0}];
   assert.ok(g.shoot({x:0,y:h,z:22},{x:0,y:0,z:-1}));
   for(let i=0;i<20;i++)g.step(.025,{});
   return g.trainingHits;
  };
  assert.equal(simulate(.60),1);
  assert.equal(simulate(1.015),0);
 }finally{art.dispose();}
});
