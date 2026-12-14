import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MILL,terrainHeight,waterAt} from '../dist/foret.js';
import {pathClearance} from '../dist/m07-forest-depth.js';
import {buildM07FallenStone,m07MillRubbleOccupies,planM07MillRubble} from '../dist/m07-mill-rubble.js';

const solids=[[12,.8,0,-5,0],[5,.8,-3.5,5,0],[3,.8,4.5,5,0],[.8,10,-6,0,0],[.8,6,6,-2,0],[3,2,2,1.5,.4],[1.6,1.4,-2,2.5,.9],[2.2,1.2,8.5,7,.2]]
 .map(([w,d,x,z,ry])=>({x:MILL.x+x,z:MILL.z+z,hx:w*.5+.35,hz:d*.5+.35,ry}));
const args={heightAt:terrainHeight,pathAt:pathClearance,waterAt,solids};

test('fallen masonry is grouped at the mill and cannot cover the entrance, wheel or valve',()=>{
 const plan=planM07MillRubble(MILL,args);
 assert.ok(plan.length>=15&&plan.length<=25);
 assert.deepEqual(plan,planM07MillRubble(MILL,args));
 for(const p of plan){
  const ox=p.x-MILL.x,oz=p.z-MILL.z;
  assert.ok(pathClearance(p.x,p.z)>=p.radius+2.10);
  assert.ok(ox<=-.85-p.radius||ox>=2.8+p.radius||oz<=3.1-p.radius||oz>=7.5+p.radius);
  assert.ok(Math.hypot(ox+3.45,oz-3.20)>=1.07+p.radius);
  assert.ok(Math.abs(ox+7.4)>=.97+p.radius||Math.abs(oz-1)>=2.55+p.radius);
  assert.ok(p.y<terrainHeight(p.x,p.z)&&p.y>=waterAt(p.x,p.z)-.013-(1e-8));
  assert.ok(m07MillRubbleOccupies(plan,p.x,p.z));
 }
 assert.equal(m07MillRubbleOccupies(plan,MILL.x+.6,MILL.z+5),false);
});

test('each fallen moellon is a small closed faceted solid with grounded support',()=>{
 const plan=planM07MillRubble(MILL,args);
 let tris=0;
 for(const p of plan){
  const g=buildM07FallenStone(T,p);g.computeBoundingBox();
  assert.ok(g.boundingBox.min.y===0&&g.boundingBox.max.y>p.h*.76&&g.boundingBox.max.y<=p.h+1e-7);
  assert.ok(g.attributes.normal.array.every(Number.isFinite));
  assert.ok(g.attributes.uv.array.every(Number.isFinite));
  tris+=g.attributes.position.count/3;
 }
 assert.ok(tris<=800);
});
