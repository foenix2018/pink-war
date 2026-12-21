import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {galleryARMode,localFloorHit,pointInPlane,createGalleryQuestAR} from '../dist/gallery-quest-ar.js';

test('iPhone and desktop-mode iPad preserve Quick Look even if XR is exposed',()=>{
 assert.equal(galleryARMode({userAgent:'Mozilla (iPhone) Safari'},true),'quick-look');
 assert.equal(galleryARMode({platform:'MacIntel',maxTouchPoints:5},true),'quick-look');
});
test('Quest mode requires runtime capability rather than a user-agent guess',()=>{
 assert.equal(galleryARMode({userAgent:'OculusBrowser/45.0 Quest'},true),'webxr');
 assert.equal(galleryARMode({userAgent:'OculusBrowser/45.0 Quest'},false),'quest-unavailable');
 assert.equal(galleryARMode({userAgent:'Desktop Chromium'},false),'legacy');
});
test('fallback floor intersection is bounded and ignores upward or horizontal views',()=>{
 const origin={y:1.55};
 assert.equal(localFloorHit(origin,{y:-1}),1.55);
 for(const y of [.5,0,-.04,-.10])assert.equal(localFloorHit(origin,{y}),null);
 assert.equal(localFloorHit({y:0},{y:-1}),null);
 assert.equal(localFloorHit({y:.05},{y:-1}),null);
});
test('manual room plane hit testing excludes points outside the tabletop',()=>{
 const corners=[{x:-1,z:-.4},{x:1,z:-.4},{x:1,z:.4},{x:-1,z:.4}];
 assert.equal(pointInPlane(0,0,corners),true);
 assert.equal(pointInPlane(.99,.39,corners),true);
 assert.equal(pointInPlane(0,.41,corners),false);
 assert.equal(pointInPlane(1.02,0,corners),false);
});
test('launch requests a session synchronously and clears busy state on denial',async()=>{
 const calls=[];let endCount=0;
 const manager=createGalleryQuestAR({},class{},{
  status:()=>{},onEnd:()=>endCount++
 });
 const xr={requestSession(mode,options){calls.push([mode,options]);return Promise.reject(Error('denied'));}};
 const launching=manager.start(xr,{root:{},bounds:()=>{}});
 assert.equal(manager.active,true);
 assert.equal(calls[0][0],'immersive-ar');
 assert.deepEqual(calls[0][1].optionalFeatures,['local-floor','hit-test','plane-detection']);
 await assert.rejects(launching,/denied/);
 assert.equal(manager.active,false);assert.equal(endCount,1);
});
test('synthetic Quest session places and repositions the real Three model, then restores it',async()=>{
 const opts=[],renders=[],scales=[];
 let close=0,resolveHit,cancelled=0,renderLoop=null,space,disposed=0,contextLost=0;
 const ref={type:'local-floor'};
 class SimSession extends EventTarget{
  visibilityState='visible';
  requestReferenceSpace(type){return Promise.resolve(type==='local-floor'?ref:{type});}
  requestHitTestSource(){return new Promise(resolve=>{resolveHit=resolve;});}
  async end(){this.dispatchEvent(new Event('end'));}
 }
 class Renderer{
  constructor(options){opts.push(options);this.shadowMap={};
   this.xr={setFramebufferScaleFactor:v=>scales.push(v),setReferenceSpaceType:v=>space=v,setSession:async()=>{},getReferenceSpace:()=>ref,setFoveation:()=>{}};
  }
  setClearColor(a,b){assert.equal(b,0);}
  setAnimationLoop(fn){renderLoop=fn;}
  render(scene){renders.push(scene);}
  dispose(){disposed++;}
  forceContextLoss(){contextLost++;}
 }
 const nativeModel=new T.Mesh(new T.BoxGeometry(.8,2,.8),new T.MeshStandardMaterial());
 const originalStage=new T.Group();originalStage.add(nativeModel);
 const session=new SimSession(),xr={requestSession:async()=>session};
 const manager=createGalleryQuestAR(T,Renderer,{status:()=>{},onEnd:()=>close++});
 await manager.start(xr,{root:nativeModel,bounds:root=>new T.Box3().setFromObject(root),name:'GHJU',soldier:true});
 assert.notEqual(nativeModel.parent,originalStage);
 assert.equal(opts[0].alpha,true);
 assert.deepEqual(scales,[.83]);assert.equal(space,'local-floor');
 const down=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.9);
 const simulate=x=>renderLoop(0,{getViewerPose:s=>{assert.equal(s,ref);return {transform:{position:{x,y:1.55,z:0},orientation:down}};}});
 simulate(0);
 const anchor=nativeModel.parent.parent.parent;
 assert.equal(anchor.visible,false);
 const reticle=renders.at(-1).children.find(o=>o.isMesh);
 assert.equal(reticle.visible,true);
 session.dispatchEvent(new Event('select'));
 assert.equal(anchor.visible,true);assert.equal(anchor.position.y,0);
 assert.equal(Math.round(nativeModel.parent.parent.scale.x*100),85);
 assert.equal(reticle.visible,false);
 simulate(1.75);session.visibilityState='visible-blurred';session.dispatchEvent(new Event('visibilitychange'));session.dispatchEvent(new Event('select'));
 assert.equal(anchor.position.x,0);assert.equal(reticle.visible,false);
 session.visibilityState='visible';session.dispatchEvent(new Event('visibilitychange'));session.dispatchEvent(new Event('select'));
 assert.equal(anchor.position.x,0);
 simulate(1.75);session.dispatchEvent(new Event('select'));
 assert.equal(anchor.position.x,1.75);
 await session.end();
 resolveHit({cancel(){cancelled++;}});
 await Promise.resolve();
 assert.equal(manager.active,false);assert.equal(nativeModel.parent,originalStage);
 assert.equal(cancelled,1);assert.equal(close,1);assert.equal(disposed,1);assert.equal(contextLost,1);
 assert.equal(renderLoop,null);
});
