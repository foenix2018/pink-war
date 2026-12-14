import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {scatter,m07TreeClearance} from '../dist/foret.js';
import {createM07PlantGrid,selectM07TreeLOD,m07CanopyRadius,M07_CANOPY_RADIUS} from '../dist/m07-forest-visibility.js';
import {createM07ProcGeometry} from '../dist/m07-proctree.js';
import {createM07Canopy} from '../dist/m07-living-canopy.js';

test('all 1300 canopy footprints clear paths and architecture, including at the most detailed LOD',()=>{
 for(const species of ['sapin','hetre'])for(const level of ['near','mid','far']){
  const g=level==='far'?createM07Canopy(T,species,level):createM07ProcGeometry(T,species,level),p=g.attributes.position;
  for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=M07_CANOPY_RADIUS[species]);
 }
 const forest=scatter(42);
 assert.equal(forest.trees.length,1300);
 for(const tree of forest.trees)assert.ok(m07TreeClearance(tree)>=m07CanopyRadius(tree));
});

test('trees do not flicker between detail levels at near and far thresholds',()=>{
 const pick=(m,p)=>selectM07TreeLOD(m*m,21,49,p);
 assert.equal(pick(22,0),0);
 assert.equal(pick(20,1),1);
 assert.equal(pick(17,1),0);
 assert.equal(pick(24,0),1);
 assert.equal(pick(48,2),2);
 assert.equal(pick(50,1),1);
 assert.equal(pick(56,1),2);
 assert.equal(pick(40,2),1);
 assert.equal(pick(4,2),0);
 assert.equal(pick(124,0),2);
});

test('spatial lookup matches brute force, but scans far fewer close plants',()=>{
 const forest=scatter(42);
 for(const [points,r] of [[forest.grass,24],[forest.ferns,34],[forest.trees,260]]){
  const grid=createM07PlantGrid(points);
  for(const [x,z] of [[-84,94],[-67,22],[9,-13],[18,-41],[65,44],[-355,40]]){
   const got=[];const scanned=grid.scan(x,z,r,(_p,i)=>got.push(i));got.sort((a,b)=>a-b);
   const expected=points.flatMap((p,i)=>(p.x-x)**2+(p.z-z)**2<=r*r?[i]:[]);
   assert.deepEqual(got,expected);
   if(r<35)assert.ok(scanned<points.length*.23);
  }
 }
});
