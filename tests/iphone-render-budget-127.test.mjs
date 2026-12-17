import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
import {installRenderBudget} from '../dist/render-budget.js';
const UA={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 27_3 like Mac OS X) AppleWebKit/605.1.15 Version/27.3 Mobile/15E148 Safari/604.1',platform:'iPhone',maxTouchPoints:5};
const canvas=(profile)=>{
 let time=0, ratio=1,w=0,h=0;
 const r={domElement:{ownerDocument:{hidden:false,addEventListener(){}}},render(){},setSize(x,y){w=x;h=y;},setPixelRatio(x){ratio=x;},getPixelRatio(){return ratio;}};
 const budget=installRenderBudget(r,profile,()=>time);
 r.setSize(852,393,false);r.setPixelRatio(renderPixelRatio(profile,3,852,393));
 return {sample(ms,n){for(let i=0;i<n;i++){time+=ms;r.render({isScene:true},{isPerspectiveCamera:true});}return budget.stats();},size:()=>[w,h,ratio]};
};
test('iPhone démarrage net et résolution abaissée plus tôt sous charge durable',()=>{
 const p=graphicsProfile(UA,'auto'),f=canvas(p),old=canvas({...p,frameTargetMs:24,frameRecoveryMs:18.5});
 assert.equal(p.iphone,true);assert.equal(renderPixelRatio(p,3,852,393),1);
 assert.equal(f.sample(16,26).scale,1);assert.equal(f.sample(110,1).scale,1);
 assert.ok(f.sample(22,86).scale<1);assert.equal(old.sample(22,86).scale,1);
 assert.deepEqual(f.size().slice(0,2),[852,393]);
 assert.equal(f.sample(16,1350).scale,1);
 assert.ok(p.preserveFrameEffects);
});
test('iPhone Performance réduit le nombre de pixels sans changer iPad et Android ni le mode élevé',()=>{
 const p=graphicsProfile(UA,'performance'),r=renderPixelRatio(p,3,852,393);
 assert.equal(r,.76);assert.ok((r/.82)**2<.86);
 assert.equal(graphicsProfile({userAgent:'iPad',platform:'iPad',maxTouchPoints:5},'performance').pixelRatioCap,.82);
 assert.equal(graphicsProfile({userAgent:'Android 15 Mobile'},'auto').frameTargetMs,24);
 assert.equal(graphicsProfile(UA,'high').pixelRatioCap,1.15);
 assert.equal(graphicsProfile(UA,'high').frameTargetMs,24);
 assert.equal(graphicsProfile({userAgent:'Quest 3 OculusBrowser'},'auto').adaptive,false);
});
