import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createWorldShadows} from '../dist/world-shadows.js';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {installRenderBudget,createFrameBudget} from '../dist/render-budget.js';
const environment={
 Mac:{platform:'MacIntel',userAgent:'Mozilla (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15',gpu:{}},
 PC:{platform:'Win32',userAgent:'Mozilla (Windows NT 10.0; Win64; x64) Chrome/133.0',gpu:{}},
 iPhone:{platform:'iPhone',userAgent:'Mozilla (iPhone; CPU iPhone OS 18_0) Safari/604.1',maxTouchPoints:5,gpu:{}},
};
test('Auto, Balanced and Ultra on Mac, PC and iPhone adapt the framebuffer without removing lights or shadows',()=>{
 for(const env of Object.values(environment)){
  for(const quality of ['auto','balanced','high']){
   const p=graphicsProfile(env,quality);
   assert.ok(p.adaptive&&p.preserveFrameEffects);
   const renderer={setPixelRatio(){},render(){},shadowMap:{enabled:true}};
   let t=0;const api=installRenderBudget(renderer,p,()=>t);
   for(let i=0;i<75;i++){t+=50;renderer.render({isScene:true},{isPerspectiveCamera:true});}
   assert.ok(api.stats().scale<1);assert.equal(renderer.shadowMap.enabled,true);
  }
 }
 assert.equal(graphicsProfile(environment.iPhone,'high').preferWebGL,true);
});
test('recurring long frames lower scene resolution even when short frames hide them in the mean',()=>{
 const b=createFrameBudget({slowFrame:24,fastFrame:19});
 for(let i=0;i<105;i++)b.sample(i%6===0?38:17);
 assert.ok(b.snapshot().p90>32);assert.ok(b.snapshot().scale<1);
});
test('same-frame views never distort the timing and a Three restore does not multiply the effective base ratio',()=>{
 let time=0,ratio=1,width=800,pixels=800,calls=0;
 const r={setPixelRatio(d){ratio=d;this.setSize(width,600,false);},getPixelRatio:()=>ratio,
  setSize(w,h){width=w;pixels=Math.floor(w*ratio);calls++;},
  render(){this.setPixelRatio(ratio);}};
 const api=installRenderBudget(r,{adaptive:true},()=>time),scene={isScene:true},cam={isPerspectiveCamera:true};
 r.setSize(800,600,false);r.setPixelRatio(1.45);assert.equal(pixels,1160);
 for(let i=0;i<90;i++){time+=32;r.render(scene,cam);time+=1;r.render(scene,cam);}
 assert.equal(api.stats().baseRatio,1.45);assert.equal(api.stats().scale,1);
 for(let i=0;i<45;i++){time+=48;r.render(scene,cam);time+=1;r.render(scene,cam);}
 assert.ok(api.stats().scale<1);assert.equal(api.stats().baseRatio,1.45);
 assert.equal(pixels,Math.floor(api.stats().pixelRatio*800));assert.ok(calls<10);
});
test('stationary contact shadows keep identical matrices without uploading them again',()=>{
 const scene=new T.Scene(),light=new T.DirectionalLight(),renderer={shadowMap:{}};
 const shadows=createWorldShadows(T,{scene,light,renderer});
 const actors=[{x:1,z:2},{x:2,z:5},{x:3,z:6}];
 const update=()=>shadows.update(1,{x:0,z:0},{maps:false,entities:actors});
 update();const buffer=shadows.contacts.instanceMatrix,initial=buffer.array.slice(),version=buffer.version;
 buffer.clearUpdateRanges();
 for(let i=0;i<180;i++)update();
 assert.deepEqual(buffer.array,initial);assert.equal(buffer.version,version);
 assert.equal(shadows.stats().contactUploads,1);assert.equal(shadows.stats().contactWrites,3);
 actors[1].x+=.2;update();assert.deepEqual(buffer.updateRanges,[{start:16,count:16}]);
 actors[2].x+=.3;update();assert.deepEqual(buffer.updateRanges,[{start:16,count:32}]);
 actors.pop();update();assert.equal(shadows.contacts.count,2);assert.equal(shadows.stats().contactWrites,5);
 shadows.dispose();
});

test('the reconstructed chapter 3 exposes the authored moon to the common shadow budget',async()=>{
 const {createM03Art}=await import('../dist/m03-reconstruction-art.js');
 const scene=new T.Scene(),group=()=>new T.Group();
 const sector={avenue:group(),annexe:group(),atelier:group(),depot:group(),ambulance:group(),meta:{lights:[]}};
 const art=createM03Art(T,scene,{sector,compact:true});
 assert.equal(art.sun.isDirectionalLight,true);
 assert.deepEqual(art.sun.position.toArray(),[-11,27,6]);
 const shadows=createWorldShadows(T,{scene,renderer:{shadowMap:{}},light:art.sun,direction:art.sun.position.clone()});
 assert.doesNotThrow(()=>shadows.update(0,{x:0,z:0}));shadows.dispose();
});
