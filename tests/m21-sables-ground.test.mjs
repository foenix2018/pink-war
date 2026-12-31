import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFootDust} from '../dist/m21-foot-dust.js';
import {moveInArena} from '../dist/game-logic.js';

test('dust is grounded, expires promptly, only uses its small cap and avoids hard floor',()=>{
 const d=createFootDust(T,{low:true}),p={x:0,z:0,elevation:0,grounded:true};
 d.step(p,0,1,'metal');d.update(.02);assert.equal(d.stats().emitted,0);
 d.step({...p,grounded:false},0,1,'sand');assert.equal(d.stats().emitted,0);
 for(let i=0;i<30;i++)d.step(p,0,i+1,i%2?'sand':'dirt',true);
 d.update(.12);assert.equal(d.stats().active,30);assert.equal(d.stats().emitted,120);
 d.update(.75);assert.equal(d.stats().active,0);assert.equal(d.mesh.visible,false);
});

test('all four sides signal only inside the last ten meters and block traversal at any height',async()=>{
 const {boundarySignal,SAND_BOUNDS}=await import('../dist/m21-red-boundary.js');
 assert.deepEqual(boundarySignal(0,0),[0,0,0,0]);
 assert.deepEqual(boundarySignal(238,0),[0,0,0,0]);
 assert.ok(boundarySignal(238.01,0)[1]>0);
 assert.ok(boundarySignal(-247.5,-247.5)[0]>.95&&boundarySignal(-247.5,-247.5)[2]>.95);
 for(const elevation of [2,35,100]){
  const p={x:246.8,z:0,elevation,worldBounds:SAND_BOUNDS};
  moveInArena(p,5,0,.55,[]);assert.ok(Math.abs(p.x-247.45)<1e-10);
  moveInArena(p,0,-500,.55,[]);assert.ok(Math.abs(p.z+247.45)<1e-10);
 }
});
