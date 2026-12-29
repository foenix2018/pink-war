import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {campaignInstanceSectors} from '../dist/campaign-render-sectors.js';
import {installN16TightDrawCull} from '../dist/n16-render-optimization.js';
const src=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('N14 mobile static sectors keep the exact set of authored transforms',()=>{
 const matrices=[];for(let i=0;i<240;i++){const m=new T.Matrix4().makeTranslation((i%6)*41,7,Math.floor(i/6)%3*42);matrices.push(m);}
 const chunks=campaignInstanceSectors(matrices,{size:40});assert.ok(chunks.length>1);assert.equal(chunks.flat().length,matrices.length);assert.equal(new Set(chunks.flat()).size,matrices.length);assert.ok(matrices.every(m=>chunks.flat().includes(m)));
});
test('N14 exact frustum skips only known static outside geometry, never shadow cameras, XR or moving equipment',()=>{
 const root=new T.Group(),scene=new T.Scene();scene.add(root);const camera=new T.PerspectiveCamera(70,1,.1,100);camera.updateMatrixWorld(true);
 const g=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial(),make=(x,z,tag)=>{const o=new T.InstancedMesh(g,mat,1);o.setMatrixAt(0,new T.Matrix4().makeTranslation(x,0,z));o.userData.n14StaticBatch=tag;root.add(o);return o;};
 const near=make(0,-5,true),far=make(70,-5,true),lift=make(70,-5,false),other=new T.PerspectiveCamera();let calls=[];
 const renderer={isWebGLRenderer:true,xr:{isPresenting:false},renderBufferDirect(...args){calls.push(args[4]);}};
 const draw=(o,cameraArg=camera)=>renderer.renderBufferDirect(cameraArg,scene,g,mat,o,null),c=installN16TightDrawCull(T,renderer,root,camera,{staticBatch:o=>o.userData.n14StaticBatch===true});
 c.begin();draw(near);draw(far);draw(lift);draw(far,other);assert.deepEqual(calls,[near,lift,far]);assert.deepEqual(c.stats(),{candidates:2,skipped:1,triangles:12});
 renderer.xr.isPresenting=true;draw(far);assert.equal(calls.at(-1),far);renderer.xr.isPresenting=false;c.begin(false);draw(far);assert.equal(calls.at(-1),far);
 camera.lookAt(70,0,-5);camera.updateMatrixWorld(true);c.begin();draw(far);assert.equal(calls.at(-1),far);assert.equal(c.stats().skipped,0);c.dispose();assert.equal(near.visible,true);assert.equal(far.layers.mask,1);
});
test('N14 opts in only for normal phone WebGL, marks only root opaque static architecture and installs after Blender replacements',()=>{
 const a=src('m14-art.js'),m=src('niveau14.js');assert.match(a,/if\(owner===root&&mat&&!mat.transparent\)o.userData.n14StaticBatch=true/);assert.match(a,/campaignInstanceSectors\(matrices,tightMobileBatches\?\{size:40\}:undefined\)/);
 assert.match(m,/profile.phone&&renderer\?\.isWebGLRenderer&&!params.has\('aerial'\)&&creatorMode\(params\)!=='control'/);assert.match(m,/await art.ready;\s*if\(tightMobile\(profile\)\)\{\s*staticDraws=batchN16StaticArt[\s\S]*?tightDrawCull=installN16TightDrawCull/);assert.match(m,/tightDrawCull\?\.begin\(!xr\?\.active\)/);assert.match(m,/tightDrawCull\?\.dispose\(\)/);
});
