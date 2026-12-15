import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planQuayMirror,setQuayMirrorLens,attachQuayMirror,createQuayRainNormal} from '../dist/m08-quay-mirror.js';

test('the dock reflection is local, with a tighter compact render and no VR extra view',()=>{
 const r={isWebGLRenderer:true,xr:{isPresenting:false}},eye={x:31,y:1.62,z:70};
 const large=planQuayMirror(eye,r),small=planQuayMirror(eye,r,{low:true});
 assert(large.active&&small.active&&small.width<large.width&&small.triangleLimit<large.triangleLimit);
 assert(!planQuayMirror({x:-63,y:1.62,z:-47},r).active);
 assert(!planQuayMirror(eye,{...r,xr:{isPresenting:true}}).active);
 assert(!planQuayMirror(eye,{...r,frameBudget:{quality:()=> 'performance'}}).active);
});

test('mirrored camera preserves the game camera and projects the ground without sliding',()=>{
 const c=new T.PerspectiveCamera(70,1.49,.05,250);
 c.position.set(33,1.68,71);c.lookAt(50,1,88);c.updateMatrixWorld(true);
 const v=c.clone(),p=new T.Vector3(36,.027,80);
 const base=p.clone().project(c);
 assert(setQuayMirrorLens(T,v,c));
 assert(Math.abs(v.position.y-(.054-1.68))<.00001);
 const reflected=p.clone().project(v);
 assert(Math.abs(reflected.x+base.x)<1e-5&&Math.abs(reflected.y-base.y)<1e-5);
 assert.equal(c.position.y,1.68);
});

test('normal map gives vertical rain variation but never changes the surface geometry',()=>{
 const t=createQuayRainNormal(T);
 assert(t.wrapS===T.RepeatWrapping&&t.generateMipmaps);
 const {data}=t.image;
 assert(data.every((v,i)=>i%4!==2||v>238));
 assert(new Set(data.filter((_,i)=>i%4===0)).size>18);
 t.dispose();
 const root=new T.Group(),m=attachQuayMirror(T,root,{low:true,webgpu:false});
 assert.equal(root.children.length,1);assert(!m.stats().active);m.dispose();assert.equal(root.children.length,0);
});
