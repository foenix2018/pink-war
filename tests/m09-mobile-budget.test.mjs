import {test} from 'node:test';
import assert from 'node:assert/strict';
import {n09MobileProfile,installN09MobileBudget,n09MobileSnapshot,n09MobileMetricLines} from '../dist/m09-mobile-budget.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
import {createFrameBudget,installRenderBudget} from '../dist/render-budget.js';
const env={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)',platform:'iPhone',maxTouchPoints:5};
const high=graphicsProfile(env,'high',true);
test('N09 high iPhone portrait retains all detail with 325k framebuffer cap, safe mode lower',()=>{
 const w=393,h=852,base=renderPixelRatio(high,3,w,h),p=n09MobileProfile(high,{width:w,height:h});
 assert.equal(base,1.15);assert.equal(p.quality,'high');assert.equal(p.artQuality,'high');assert.equal(p.preserveFrameEffects,high.preserveFrameEffects);
 for(const key of ['shadows','antialias','skyWidth','preferWebGL'])assert.equal(p[key],high[key]);
 const ratio=renderPixelRatio(p,3,w,h);assert.ok(w*h*ratio*ratio<=325001);assert.ok(ratio<1.0);
 assert.ok(ratio*ratio/(base*base)<.75);
 const safe=n09MobileProfile(high,{width:w,height:h,safe:true});assert.ok(renderPixelRatio(safe,3,w,h)<=.75);
 const landscape=n09MobileProfile(high,{width:h,height:w});assert.ok(h*w*renderPixelRatio(landscape,3,h,w)**2<=350001);
});
test('N09 profile leaves desktop, tablet economy and XR untouched, never promotes a lower tier',()=>{
 for(const profile of [graphicsProfile({userAgent:'Chrome'},'high'),graphicsProfile({userAgent:'iPad',maxTouchPoints:5},'high'),graphicsProfile({userAgent:'Quest 3',maxTouchPoints:5},'high')])assert.equal(n09MobileProfile(profile),profile);
 const low=graphicsProfile(env,'low',true),p=n09MobileProfile(low,{width:393,height:852});
 assert.equal(p.artQuality,'low');assert.ok(p.pixelRatioCap<=low.pixelRatioCap);
});
test('sustained slow rendering cannot restore high DPR without fast windows; stable recovery still works',()=>{
 const p=n09MobileProfile(high,{width:393,height:852});
 const b=createFrameBudget({enabled:p.adaptive,minScale:p.frameMinimumScale,slowFrame:p.frameTargetMs,fastFrame:p.frameRecoveryMs,utile:p.phone&&!p.frameHoldWhenSlow,stableWindows:p.frameRecoveryWindows,downshift:.91});
 for(let i=0;i<1800;i++)b.sample(36);
 assert.equal(b.snapshot().scale,.71);assert.ok(b.snapshot().degraded);
 for(let i=0;i<2500;i++)b.sample(12);
 assert.equal(b.snapshot().scale,1);assert.equal(b.snapshot().degraded,false);
});
test('live quality update / safe mode stay inside N09 budget without touching renderer geometry or effects',()=>{
 const records=[],renderer={frameBudget:{configure(p){records.push(p);},setLiveProfile(p){records.push(p);}},domElement:{width:350,height:700},info:{memory:{textures:19,geometries:25},programs:[{}],render:{calls:40,triangles:444}},};
 let mode=false;const b=installN09MobileBudget(renderer,{getViewport:()=>({width:393,height:852}),isSafe:()=>mode});
 b.setLiveProfile(high);mode=true;b.configure(high);assert.equal(records[0].maxPixels,325000);assert.equal(records[1].pixelRatioCap,.75);
 assert.equal(installN09MobileBudget(renderer),b);assert.equal(n09MobileSnapshot(renderer).textures,19);assert.equal(n09MobileSnapshot(renderer).pixels,245000);assert.ok(n09MobileMetricLines(renderer).every(x=>typeof x==='string'));
});
test('shared real renderer budget honors N09 caps after repeated native draws and live High selection',()=>{
 let time=0,ratio=1,realloc=0;const r={
  domElement:{width:393,height:852,ownerDocument:{defaultView:{devicePixelRatio:3},hidden:false,addEventListener(){},removeEventListener(){}}},
  render(){},getPixelRatio(){return ratio;},setPixelRatio(value){ratio=value;realloc++;},setSize(w,h){this.domElement.width=Math.floor(w*ratio);this.domElement.height=Math.floor(h*ratio);},
  getRenderTarget(){return null;},getScissorTest(){return false;},xr:{isPresenting:false}
 };
 const p=n09MobileProfile(high,{width:393,height:852});installRenderBudget(r,p,()=>time);
 let safe=false;installN09MobileBudget(r,{getViewport:()=>({width:393,height:852}),isSafe:()=>safe});
 r.setPixelRatio(renderPixelRatio(p,3,393,852));r.setSize(393,852,false);
 const cap=ratio;
 for(let i=0;i<1800;i++){time+=36;r.render({isScene:true},{isPerspectiveCamera:true});}
 assert.ok(ratio<=cap*.72);assert.ok(realloc<25,'no repeated pixel allocation at steady scale');
 for(let i=0;i<2000;i++){time+=12;r.render({isScene:true},{isPerspectiveCamera:true});}
 assert.ok(Math.abs(ratio-cap)<1e-5);
 r.frameBudget.setLiveProfile(high);assert.ok(ratio<1.0);safe=true;r.frameBudget.setLiveProfile(high);assert.ok(ratio<=.75);
});
