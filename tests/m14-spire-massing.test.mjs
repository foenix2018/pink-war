import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M14_SPIRE,attachM14SpireMassing,m14SpireVertex} from '../dist/m14-spire-massing.js';
import {buildCollisions} from '../dist/m14-layout.js';
test('the tower changes silhouette across thirteen levels; decks stay at their design heights',()=>{
 const y=M14_SPIRE.levels.map(r=>r[0]),r=M14_SPIRE.levels.map(r=>r[1]);
 assert.equal(y.length,13);assert.ok(y.every((v,i)=>!i||v>y[i-1]));
 assert.ok(r[5]>r[4]&&r[7]<r[6]&&r[9]>r[8]);
 assert.deepEqual(M14_SPIRE.decks.map(x=>x[0]),[28,73,117,151,160]);
 assert.equal(m14SpireVertex(68,10,9,.3,.2)[1],68);
});
test('new architecture is bounded and does not change circulation or collisions',()=>{
 const g=new T.Group(),M={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 const c=JSON.stringify(buildCollisions()),f=attachM14SpireMassing(T,g,M,{compact:true});
 assert.equal(f.stats.decks,5);assert.ok(f.stats.pinkFields>100&&f.stats.triangles<3000&&f.stats.batches<=5);
 for(const o of g.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);f.dispose();assert.equal(g.children.length,0);
});
