import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canLoadRefugeExterior,refugeRecoveryURL,refugeStartupPolicy,beginRefugeMobileBoot} from '../dist/refuge-startup.js';
const cam=(z,y=1.6)=>({position:{z,y}});
test('portable refuge starts with fewer pixels, no AA and no auxiliary assets on its initial image',()=>{
 const p={phone:true,pixelRatioCap:1.15,maxPixels:3000000,antialias:true,shadows:true};
 const mobile=refugeStartupPolicy(p);assert.equal(mobile.staged,true);
 assert.equal(mobile.render.maxPixels,550000);assert.equal(mobile.render.pixelRatioCap,.82);
 assert.equal(mobile.render.antialias,false);assert.equal(mobile.render.shadows,false);
 assert.equal(p.maxPixels,3000000,'does not mutate the user quality selection');
 const desktop={...p,phone:false};
 assert.equal(refugeStartupPolicy(desktop).render,desktop);
 const safe=refugeStartupPolicy(desktop,{safe:true});assert.equal(safe.staged,true);assert.equal(safe.startInFirstPerson,true);
});
test('portable panorama is not requested before the first image or around an indoor circuit',()=>{
 assert.equal(canLoadRefugeExterior(cam(-8),{staged:true,firstFrame:false}),false);
 assert.equal(canLoadRefugeExterior(cam(10),{staged:true}),false);
 assert.equal(canLoadRefugeExterior(cam(-3,-8),{staged:true}),false);
 assert.equal(canLoadRefugeExterior(cam(-8),{staged:true,inspection:true}),false);
 assert.equal(canLoadRefugeExterior(cam(-8),{staged:true}),true);
 assert.equal(canLoadRefugeExterior(cam(25),{staged:true,wideView:true}),true);
 assert.equal(canLoadRefugeExterior(cam(10),{staged:false}),true);
});
test('graphics recovery keeps the hero and origin, and does not modify quality or progression',()=>{
 const u=new URL(refugeRecoveryURL('https://pink-war.vercel.app/planque.html?character=lylu&entrance=range&quality=high'));
 assert.equal(u.pathname,'/planque.html');
 for(const [k,v] of Object.entries({character:'lylu',entrance:'range',quality:'high',safe:'1',renderer:'webgl'}))assert.equal(u.searchParams.get(k),v);
});
test('playing UI starts after the real first frame and context loss can stop the loop',()=>{
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/await renderRefuge\(\);if\(renderStopped\)return;[\s\S]*?firstFrameDone=true;ready=true/);
 assert.match(src,/webglcontextlost/);
 assert.match(src,/catch\(error=>\{console.error\(error\);stopRefugeRender/);
 assert.match(src,/if\(!stagedRefuge\&\&civilMode\&\&rig\)void nanoChambers.store/);
 assert.match(src,/if\(!stagedRefuge\)await ensurePlayerRig/);
});

test('iPhone first-person startup never waits for optional avatars or mission armor',()=>{
 const s=refugeStartupPolicy({ios:true,phone:true,pixelRatioCap:2,maxPixels:2000000},{quality:'high'});
 assert.equal(s.startInFirstPerson,true);
 const safe=refugeStartupPolicy({ios:true,phone:true,pixelRatioCap:2,maxPixels:2000000},{quality:'high',safe:true});
 assert.equal(safe.render.maxPixels,190000);
 assert.ok(safe.render.maxPixels<s.render.maxPixels);
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/if\(!compactAppleRefuge\)\{\s+progress\(.9[^]*?await loadHero\(\);\s+if\(wornAtEntry\)await equipArrivalArmor\(\)/);
 assert.match(src,/if\(firstFrameDone\)try\{saveCurrent\(\);\}/);
});

test('interrupted mobile boot gets a single automatic fallback without touching saves',()=>{
 const m=new Map([['progress','untouched']]);
 const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 assert.equal(beginRefugeMobileBoot(storage,'lylu',{now:1000}).recover,false);
 assert.equal(beginRefugeMobileBoot(storage,'ghju',{now:1500}).recover,false);
 assert.equal(beginRefugeMobileBoot(storage,'lylu',{now:2000}).recover,true);
 assert.equal(beginRefugeMobileBoot(storage,'lylu',{now:2100,safe:true}).recover,false);
 assert.equal(beginRefugeMobileBoot(storage,'lylu',{now:2200}).recover,false);
 const late=beginRefugeMobileBoot(storage,'lylu',{now:180000});
 assert.equal(late.recover,false);
 late.clear();assert.equal(m.get('progress'),'untouched');
});

test('Apple and recovery boots do not pre-upload invisible rooms or warm Cel before play',()=>{
 const p={phone:true,ios:true,pixelRatioCap:2,maxPixels:3000000};
 assert.equal(refugeStartupPolicy(p,{quality:'high'}).eagerGpuWarmup,false);
 assert.equal(refugeStartupPolicy(p,{safe:true,quality:'high'}).eagerGpuWarmup,false);
 assert.equal(refugeStartupPolicy({...p,ios:false},{quality:'high'}).eagerGpuWarmup,true);
 const src=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(src,/if\(startup.eagerGpuWarmup\)\{[\s\S]*?await decor.prechauffer\(\{camera:visit,etape\}\);await decor.prechaufferVivant/);
 assert.match(src,/if\(startup.eagerGpuWarmup&&mobileRefuge&&renderer.pwCelRenderer/);
 assert.match(src,/firstFrameDone=true;ready=true;progress\(1,'Refuge prêt'\)/);
 assert.match(src,/window.__pwDiag\?\.phase\?\.\(text\)/);
 assert.match(src,/const idle=performance.now\(\)-lastRefugeProgress/);
 assert.match(src,/if\(idle>90000&&!safeRefuge\)autoRefugeRecovery/);
 assert.doesNotMatch(src,/mobileRecoveryWait=setTimeout/);
});
