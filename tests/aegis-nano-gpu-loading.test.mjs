import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createNanoGpuLoading} from '../dist/aegis-nano-gpu-loading.js';
function fixture(){
 const root=new T.Group(),outside=new T.Group(),geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));
 const t=new T.DataTexture(new Uint8Array([255,0,0,255]),1,1);t.needsUpdate=true;
 const m=new T.MeshBasicMaterial({map:t});const gs=[];
 for(let i=0;i<7;i++){const g=i===0?geom:geom.clone();root.add(new T.Mesh(g,m));gs.push(g);}
 root.add(new T.Mesh(gs[0],m));const ext=new T.Mesh(geom.clone(),new T.MeshBasicMaterial());outside.add(ext);
 return {root,outside,gs,t,ext};
}
function simulatedRenderer(){
 let target={original:true},vp=new T.Vector4(2,3,200,100),sc=new T.Vector4(5,6,150,90),scOn=true;
 const calls=[],r={isWebGLRenderer:true,autoClear:false,shadowMap:{enabled:true},info:{autoReset:true,render:{calls:17,triangles:120}},properties:{get:()=>({__webglTexture:{}})},xr:{isPresenting:false},
 getRenderTarget:()=>target,getActiveCubeFace:()=>2,getActiveMipmapLevel:()=>1,setRenderTarget(v){target=v;},
 getViewport:v=>v.copy(vp),getScissor:v=>v.copy(sc),getScissorTest:()=>scOn,
 setViewport(...v){vp=v[0]?.isVector4?v[0].clone():new T.Vector4(...v);},setScissor(...v){sc=v[0]?.isVector4?v[0].clone():new T.Vector4(...v);},setScissorTest(v){scOn=v;},
 initTexture(t){calls.push({kind:'texture',t});},
 render(scene){assert.equal(target.width,4);assert.equal(target.height,4);assert.ok(scene.children.every(o=>!o.frustumCulled&&!o.material.colorWrite));calls.push({kind:'geometry',gs:scene.children.map(o=>o.geometry)});this.info.render.calls+=scene.children.length;}
 };return {r,calls,state:()=>({target,vp:vp.toArray(),sc:sc.toArray(),scOn,autoClear:r.autoClear,shadow:r.shadowMap.enabled,info:{...r.info.render},autoReset:r.info.autoReset})};
}
test('Budgeted warm uploads deduplicated exact CPU geometry and textures, restores renderer state, never changes visible root',()=>{
 const {root,gs,t}=fixture(),{r,calls,state}=simulatedRenderer(),initial=state();
 const gpu=createNanoGpuLoading(T,r,()=>[root],{low:true,batch:3});
 assert.equal(gpu.ready,false);assert.equal(gpu.start(),true);assert.equal(gpu.start(),false);
 assert.equal(gpu.step(),false);assert.equal(calls.length,1);assert.equal(calls[0].t,t);
 for(let i=0;i<2;i++){assert.equal(gpu.step(),false);assert.deepEqual(state(),initial);}
 assert.equal(gpu.step(),true);assert.deepEqual(state(),initial);
 assert.deepEqual(calls.slice(1).map(c=>c.gs.length),[3,3,1]);assert.deepEqual(calls.slice(1).flatMap(c=>c.gs),gs);
 assert.equal(root.children.length,8);assert.ok(root.children.every(o=>o.visible));assert.equal(gpu.snapshot().geometry.uploaded,7);assert.equal(gpu.snapshot().renders,3);assert.equal(gpu.snapshot().progress,1);
});
test('Only private roots evict once, preserve reusable CPU data, warm again; helper disposal never frees source',()=>{
 const {root,gs,t,ext}=fixture(),{r}=simulatedRenderer();let g=0,tx=0,outside=0;
 for(const x of gs)x.addEventListener('dispose',()=>g++);t.addEventListener('dispose',()=>tx++);ext.geometry.addEventListener('dispose',()=>outside++);
 const gpu=createNanoGpuLoading(T,r,()=>[root],{low:true});
 gpu.start();while(!gpu.step()){}assert.equal(gpu.evict(),true);assert.equal(gpu.evict(),false);assert.equal(g,7);assert.equal(tx,1);assert.equal(outside,0);assert.equal(gpu.ready,false);assert.equal(gs[0].attributes.position.array.length,9);
 assert.equal(gpu.start(),true);while(!gpu.step()){}assert.equal(gpu.ready,true);gpu.dispose();assert.equal(g,7);assert.equal(tx,1);
});
test('GPU failure restores target and state; fail open, retry after eviction; desktop/WebGPU unsupported ready',()=>{
 const {root}=fixture(),{r,state}=simulatedRenderer(),initial=state(),render=r.render;
 const gpu=createNanoGpuLoading(T,r,()=>[root],{low:true});gpu.start();gpu.step();r.render=()=>{throw Error('GPU unavailable');};
 assert.equal(gpu.step(),true);assert.deepEqual(state(),initial);assert.equal(gpu.snapshot().phase,'fallback');assert.equal(gpu.snapshot().failed,1);
 gpu.evict();r.render=render;gpu.start();while(!gpu.step()){}assert.equal(gpu.snapshot().phase,'ready');
 for(const renderer of [null,{isWebGPU:true},r]){const u=createNanoGpuLoading(T,renderer,[root],{low:renderer!==r});assert.equal(u.ready,true);assert.equal(u.evict(),false);assert.equal(u.step(),true);}
});
