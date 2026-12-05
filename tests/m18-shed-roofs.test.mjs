import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {paintHelixDepth} from '../dist/m18-helix-depth.js';
import {planM18ShedRoofs,attachM18ShedRoofs} from '../dist/m18-shed-roofs.js';

test('six unique shed silhouettes remain over their own walls and below their stacks',()=>{
 const plans=planM18ShedRoofs();assert.equal(plans.length,6);const patterns=new Set();
 for(const p of plans){
  assert.ok(p.base<p.p.y-3.1+p.p.h*.8);
  assert.ok(p.cross.every(([x,h])=>Math.abs(x-p.p.x)<=p.p.a*1.04+1e-8&&h>=p.base&&h<p.p.y+p.p.h));
  assert.ok(p.cross.every(([x],i)=>i===0||x>p.cross[i-1][0]));
  assert.equal(p.cross[0][1],p.base);assert.equal(p.cross.at(-1)[1],p.base);
  const a=p.cross.map(([x,y])=>[(x-p.p.x)/p.p.a,(y-p.base)/Math.min(p.p.h*.23,3.2)].map(x=>x.toFixed(2)));
  patterns.add(JSON.stringify(a));
 }
 assert.equal(patterns.size,6);
});
test('only twelve old roof boxes are retired, with the six hoods batched by finish',()=>{
 const noop=()=>{},n={box:noop,beam:noop,inst:noop,cyl:noop};
 const a=paintHelixDepth(n,{compact:true}),b=paintHelixDepth(n,{compact:true,omitOldShedRoofs:true});
 assert.equal(a.pieces-b.pieces,12);assert.equal(a.sheds,b.sheds);assert.equal(a.roofSupports,b.roofSupports);
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=attachM18ShedRoofs(T,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;}});
 assert.equal(r.stats.sheds,6);assert.equal(r.stats.batches,4);assert.ok(r.stats.triangles<225);
 r.dispose();assert.equal(root.children.length,0);
});
