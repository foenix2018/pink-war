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

import {quayMirrorNeedsRefresh,janusViewPassPolicy} from '../dist/m08-quay-mirror.js';
import {createCampaignInstanceViewBudget} from '../dist/campaign-instance-view-budget.js';
test('phone mirror keeps wet reflections with bounded resolution; full desktop and low unchanged',()=>{
 const r={isWebGLRenderer:true,xr:{isPresenting:false}},eye={x:31,y:1.62,z:70};
 const large=planQuayMirror(eye,r),compact=planQuayMirror(eye,r,{compact:true}),low=planQuayMirror(eye,r,{low:true,compact:true});
 assert.equal(large.width*large.height,230400);assert.equal(compact.width*compact.height,129600);
 assert.equal(1-(compact.width*compact.height)/(large.width*large.height),.4375);assert.equal(compact.triangleLimit,56000);
 assert.ok(low.width<compact.width&&compact.active&&compact.step>large.step);
 assert(!planQuayMirror(eye,{...r,xr:{isPresenting:true}},{compact:true}).active);
});
test('cached reflection does not restore buffers; fresh reflection does, primary packing remains active',()=>{
 const plan=planQuayMirror({x:31,y:1.62,z:70},{isWebGLRenderer:true},{compact:true});
 const cached=quayMirrorNeedsRefresh(plan,true,1.02,1,.04);
 assert(!cached);assert(quayMirrorNeedsRefresh(plan,true,1.12,1,.04));
 assert(quayMirrorNeedsRefresh(plan,true,1.02,1,.31));assert(quayMirrorNeedsRefresh(plan,false,1,1,0));
 assert(!quayMirrorNeedsRefresh({...plan,active:false},false,3,1,1));
 assert.deepEqual(janusViewPassPolicy({mirrorRefresh:cached}),{restoreSource:false,packPrimary:true});
 assert.deepEqual(janusViewPassPolicy({mirrorRefresh:true}),{restoreSource:true,packPrimary:true});
 assert.deepEqual(janusViewPassPolicy({shadow:true,mirrorRefresh:true}),{restoreSource:true,packPrimary:false});
 assert.deepEqual(janusViewPassPolicy({xr:true}),{restoreSource:true,packPrimary:false});
});
test('reflective quay with repeated fresh/cached frames keeps full reflection input and packs every primary frame',()=>{
 const r={isWebGLRenderer:true},eye={x:31,y:1.62,z:70},plan=planQuayMirror(eye,r,{compact:true});
 const root=new T.Group(),g=new T.BoxGeometry(1,1,1,5,5,5),mat=new T.MeshStandardMaterial(),o=new T.InstancedMesh(g,mat,180);
 o.userData.campaignStaticView=true;for(let i=0;i<180;i++){const t=i*2*Math.PI/180;o.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.cos(t)*45,0,Math.sin(t)*45));}
 root.add(o);const original=o.instanceMatrix.array.slice(),camera=new T.PerspectiveCamera(70,852/393,.06,300);camera.lookAt(0,0,-1);camera.updateMatrixWorld(true);
 const budget=createCampaignInstanceViewBudget(T,root);let clock=-Infinity,refreshes=0,packed=0,oldPrimary=0;
 for(let f=0;f<60;f++){const t=f/60,refresh=quayMirrorNeedsRefresh(plan,refreshes>0,t,clock,0),p=janusViewPassPolicy({mirrorRefresh:refresh});
  if(p.restoreSource)budget.restore();
  if(refresh){assert.equal(o.count,180);assert.deepEqual(o.instanceMatrix.array,original);clock=t;refreshes++;}
  budget.update(camera,p.packPrimary);assert(o.count<180);packed+=o.count;oldPrimary+=180;
 }
 assert.equal(refreshes,9);assert.ok(packed<oldPrimary*.65);budget.restore();assert.deepEqual(o.instanceMatrix.array,original);
 console.log('quay fixture:',{reflectionFrames:refreshes,mainInstancesBefore:oldPrimary,mainInstancesAfter:packed,ratio:packed/oldPrimary});
});
