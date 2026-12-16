import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {createFrameBudget} from '../dist/render-budget.js';
import {bindXRFrameBudget} from '../dist/xr-frame-budget.js';

test('these four device families keep their quality profiles and respond to sustained load',()=>{
 const win={userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',platform:'Win32',gpu:{}};
 const phone={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',maxTouchPoints:5,gpu:{}};
 const quest={userAgent:'Mozilla/5.0 OculusBrowser/38.0',gpu:{}};
 for(const [env,load,limit] of [[win,21,19.5],[{...win,maxTouchPoints:10},23,21.5],[phone,26,24]]){
  const profile=graphicsProfile(env,'auto');
  assert.equal(profile.frameTargetMs,limit);
  assert.equal(profile.preserveFrameEffects,true);
  assert.ok(graphicsProfile(env,'high').detailAdaptive);
  const b=createFrameBudget({enabled:profile.adaptive,slowFrame:profile.frameTargetMs,fastFrame:profile.frameRecoveryMs,stableWindows:6});
  for(let i=0;i<60;i++)b.sample(load);
  assert.ok(b.snapshot().scale<1);
  for(let i=0;i<1800;i++)b.sample(1000/60);
  assert.equal(b.snapshot().scale,1);
 }
 assert.equal(graphicsProfile(phone).preferWebGL,true);
 const h=graphicsProfile(quest);assert.ok(h.headset&&!h.adaptive);
});

async function drive({dt,visibility='visible',reject=false,api=true,base=90,duration=21000}){
 let now=0,frames=0;const requests=[],foveation=[];
 const session={frameRate:base,visibilityState:visibility,supportedFrameRates:new Float32Array([60,72,80,90])};
 if(api)session.updateTargetFrameRate=async(hz)=>{requests.push([now,hz,foveation.at(-1)]);if(reject)throw new Error('test refusal');session.frameRate=hz;};
 const fn=bindXRFrameBudget({xr:{setFoveation:v=>foveation.push(v)}},session,()=>++frames);
 for(let i=0;now<duration;i++){now+=dt;assert.equal(fn(now,{}),i+1);for(let j=0;j<7;j++)await Promise.resolve();}
 return {requests,frames};
}
test('XR lowers only supported rates after foveation maxes out, without slipping below 72 Hz',async()=>{
 const r=await drive({dt:1000/55});
 assert.deepEqual(r.requests.map(x=>x[1]),[80,72]);
 assert.ok(r.requests.every(x=>x[2]===1));
 assert.ok(r.requests[1][0]-r.requests[0][0]>=8000);
 assert.ok(r.frames>500);
});
test('stable, hidden and unsupported XR sessions do not switch; rejections are paced',async()=>{
 for(const args of [{dt:1000/90},{dt:1000/55,visibility:'hidden'},{dt:1000/55,api:false},{dt:1000/50,base:72},{dt:205}]){
  assert.deepEqual((await drive(args)).requests,[]);
 }
 const rejected=await drive({dt:1000/55,reject:true});
 assert.ok(rejected.requests.length>=1);
 for(let i=1;i<rejected.requests.length;i++)assert.ok(rejected.requests[i][0]-rejected.requests[i-1][0]>=8000);
});
