import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {facadePlan} from '../dist/m15-facades.js';
import {WALLS,buildCollisions} from '../dist/m15-layout.js';
import {isM15ServiceFacade,planM15ServiceFacade,attachM15ServiceFacades} from '../dist/m15-service-facades.js';
const bays=facadePlan(),chosen=bays.filter(isM15ServiceFacade);

test('the data and disposal wings have different shells and keep real doorways clear',()=>{
 assert.deepEqual([...new Set(chosen.map(p=>p.room))],['data','destruct']);
 assert.ok(!bays.filter(p=>p.room==='pods'||p.room==='lab').some(isM15ServiceFacade));
 const shape=new Map();
 for(const p of chosen){
  const w=WALLS.find(w=>w.id===p.wall),s=planM15ServiceFacade(p);
  assert.ok(w);
  assert.ok(Math.abs(p.u)+p.span/2<Math.max(w.w,w.d)/2-.2);
  assert.ok(Math.max(...s.lower.map(([y])=>y))<Math.min(...s.upper.map(([y])=>y))-2);
  for(const z of [s.lower,s.upper]){assert.equal(z[0][1],0);assert.equal(z.at(-1)[1],0);}
  assert.ok(s.maxDepth<=.70);
  shape.set(p.room,[s.maxDepth,s.lower.length,s.upper.length]);
 }
 assert.notDeepEqual(shape.get('data'),shape.get('destruct'));
});
test('folds reuse four existing material batches and preserve all simulation obstacles',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint','polymer'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM15ServiceFacades(T,bays,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;}});
 assert.equal(p.stats.bays,chosen.length);assert.equal(p.stats.batches,4);
 assert.ok(p.stats.bays===36&&p.stats.triangles<3000&&p.stats.triangles<p.stats.bays*12*14);
 for(const m of root.children)assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
