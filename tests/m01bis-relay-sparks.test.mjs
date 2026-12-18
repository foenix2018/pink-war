import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachRelaySparksV2,RELAY_SPARKS_V2 as recipe} from '../dist/m01bis-relay-sparks.js';
test('la V2 reste locale, sobre, mise à jour seulement pendant une décharge',()=>{
 assert.deepEqual([recipe.minInterval,recipe.jitter,recipe.defaultIntensity,recipe.flashDecay,recipe.branchSteps],[.07,.24,2,.65,4]);
 for(const low of [false,true]){
  const root=new T.Group(),p=attachRelaySparksV2(T,root,{low});
  assert.equal(p.stats().visible,false);
  const a=[72,3.8,-86.8],b=[74.4,4,-88.3],norm={x:-.8,y:.05,z:-.2};
  p.trigger(0,a,norm);p.trigger(2,b,norm);p.update(.05);
  assert.deepEqual(p.stats().spots,[[0,...a],[2,...b]]);
  assert.equal(p.stats().visible,true);
  const lines=root.children.filter(o=>o.isLineSegments);assert.equal(lines.length,1);
  assert.ok(lines[0].geometry.drawRange.count<=44);
  const sp=root.children.filter(o=>o.isSprite&&o.visible);
  assert.equal(sp.length,2);
  assert.ok(sp.every(o=>o.scale.x<=.32&&o.material.depthWrite===false));
  const identical=sp.every(o=>o.material.map===sp[0].material.map);
  assert.equal(identical,true,'un seul halo partagé');
  for(let i=0;i<60;i++)p.update(.02);
  assert.equal(p.stats().visible,false);assert.equal(p.stats().spots.length,0);
 }
});
