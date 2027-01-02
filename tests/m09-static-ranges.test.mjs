import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createN09StaticRanges} from '../dist/m09-static-ranges.js';
function fixture(){
 const root=new T.Group(),g=new T.BufferGeometry(),pos=[],indices=[];
 for(const x of [-100,-99,0,.2,100,101]){const n=pos.length/3;pos.push(x,0,-10,x+.1,0,-10,x,.1,-10);indices.push(n,n+1,n+2);}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeBoundingSphere();
 const o=new T.Mesh(g,new T.MeshBasicMaterial());o.name='Blender / facade';root.add(o);
 const eye=new T.PerspectiveCamera(60,1,.1,1000);eye.updateMatrixWorld(true);const renderer={isWebGLRenderer:true,shadowMap:{enabled:false}};
 const budget=createN09StaticRanges(T,root,{chunkTriangles:1,minimumTriangles:1,padding:.01});
 return {root,g,o,eye,renderer,budget,indices};
}
test('exact contiguous range retains every in-frustum chunk and does not change order or collision range',()=>{
 const f=fixture();let seen;
 f.budget.wrap(f.renderer,f.eye,()=>{seen={...f.g.drawRange};});assert.deepEqual(seen,{start:6,count:6});
 assert.deepEqual(f.g.drawRange,{start:0,count:Infinity});assert.deepEqual([...f.g.index.array],f.indices);
 assert.deepEqual(f.budget.stats(),{candidates:1,chunks:6,sourceTriangles:6,trimmedMeshes:1,avoidedTriangles:4});
 f.eye.rotation.y=-Math.PI*.465;f.eye.updateMatrixWorld(true);
 f.budget.wrap(f.renderer,f.eye,()=>{assert.equal(f.g.drawRange.start,12);assert.equal(f.g.drawRange.count,6);});
 assert.deepEqual(f.g.drawRange,{start:0,count:Infinity});
});
test('real shadows, XR, non-WebGL, changed transforms and shared geometry retain full original range',()=>{
 const f=fixture();let reads=0;const check=()=>{reads++;assert.equal(f.g.drawRange.count,Infinity);};
 f.o.castShadow=true;f.budget.wrap(f.renderer,f.eye,check,{shadowMayRender:true});f.renderer.shadowMap.enabled=true;f.budget.wrap(f.renderer,f.eye,check);
 f.renderer.shadowMap.enabled=false;f.renderer.xr={isPresenting:true};f.budget.wrap(f.renderer,f.eye,check);f.renderer.xr.isPresenting=false;
 f.budget.wrap({isWebGLRenderer:false},f.eye,check);f.o.position.x=5;f.budget.wrap(f.renderer,f.eye,check);
 const shared=new T.Mesh(f.g,f.o.material);shared.name='Blender / copie';f.root.add(shared);const x=createN09StaticRanges(T,f.root,{minimumTriangles:1,chunkTriangles:1});assert.equal(x.stats().candidates,0);assert.equal(reads,5);
});
test('exception and asynchronous completion always restore full draw range',async()=>{
 const f=fixture();assert.throws(()=>f.budget.wrap(f.renderer,f.eye,()=>{throw Error('interrupted');}),/interrupted/);assert.equal(f.g.drawRange.count,Infinity);
 await f.budget.wrap(f.renderer,f.eye,async()=>assert.equal(f.g.drawRange.count,6));assert.equal(f.g.drawRange.count,Infinity);
});

test('cached manual real shadow map cannot consume ranges; a shadow refresh retains full caster',()=>{
 const f=fixture();f.o.castShadow=true;f.renderer.shadowMap={enabled:true,autoUpdate:false,needsUpdate:false};
 f.budget.wrap(f.renderer,f.eye,()=>assert.equal(f.g.drawRange.count,6),{shadowMayRender:true});
 assert.equal(f.g.drawRange.count,Infinity);f.renderer.shadowMap.needsUpdate=true;
 f.budget.wrap(f.renderer,f.eye,()=>assert.equal(f.g.drawRange.count,Infinity),{shadowMayRender:true});
});
