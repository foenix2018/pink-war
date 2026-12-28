import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {m15StartupBudget,awaitM15StartupStage} from '../dist/m15-startup-budget.js';
const iphone={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15',maxTouchPoints:5};
const desktop={userAgent:'Mozilla/5.0 (X11; Linux x86_64)',maxTouchPoints:0};
const src=readFileSync(new URL('../dist/niveau15.js',import.meta.url),'utf8');
const manifest=(tag)=>JSON.parse(readFileSync(new URL(`../dist/assets/m15/obj/n15-residual-${tag}.json`,import.meta.url),'utf8'));
test('iPhone High campaign uses the matched compact geometry/PBR and bounded hero textures, not Economy rendering',()=>{
 const p=graphicsProfile(iphone,'high');assert.equal(p.quality,'high');assert.equal(p.pixelRatioCap,1.15);assert.equal(p.preferWebGL,true);
 assert.deepEqual(m15StartupBudget(p,'high'),{compactArt:true,artQuality:'normal',heroTextureEdge:512});
 const full=manifest('full'),compact=manifest('compact');assert.equal(compact.expectedMeshes,full.expectedMeshes);assert.ok(compact.rawBytes<full.rawBytes);assert.ok(compact.expectedInstances<full.expectedInstances);
});
test('desktop and High creator inspection retain full assets; mobile campaign modes remain consistent',()=>{
 const full={compactArt:false,artQuality:'high',heroTextureEdge:0};
 assert.deepEqual(m15StartupBudget(graphicsProfile(desktop,'high'),'high'),full);
 assert.deepEqual(m15StartupBudget(graphicsProfile(iphone,'high'),'high',{inspection:true}),full);
 for(const q of ['auto','balanced','performance','low'])assert.equal(m15StartupBudget(graphicsProfile(iphone,q),q).compactArt,true);
});
test('the playable entry selects one matching art budget and sizes the canvas before scene construction',()=>{
 for(const needle of ['quality:startupBudget.artQuality','preloadM15SurfaceBake(T,{compact:startupBudget.compactArt})','attachM15FamilyRegister(T,postProps.group,{compact:startupBudget.compactArt})','prepareN15Residual(T,scene,{low:startupBudget.compactArt,onProgress:'])assert.ok(src.includes(needle),needle);
 const boot=src.slice(src.indexOf('async function boot()'));assert.ok(boot.indexOf('resize();enemyDestructionFX=')<boot.indexOf('createWorld(profile,surfaceBake)'));
 assert.ok(boot.indexOf('await awaitM15StartupStage(art.ready')<boot.indexOf('await attachM15FamilyRegister'));
 assert.ok(boot.indexOf('await attachM15FamilyRegister')<boot.indexOf('await prepareN15Residual'));
 assert.ok(boot.indexOf('await ordreHumains?.ready')<boot.indexOf('startMission();snapCamera()'));
 assert.ok(boot.indexOf('renderer.render(scene,camera)')<boot.indexOf('hud.hidden=false'));
});
test('a failed WebGL boot does not start a second world on the same page or pretend to switch to WebGL',()=>{
 assert.ok(src.includes("&&rendererBackend(renderer)==='webgpu'"));
 assert.ok(src.includes("&&!startupPreferWebGL&&rendererBackend(renderer)!=='webgl'"));
 assert.ok(src.includes('if(bootFailed||recovering){location.replace(campaignRecoveryURL(location.href,{checkpointStarted}));return;}'));
 assert.match(src,/mission\.start\(\{resume:params\.get\('resume'\)!=='0'\}\);checkpointStarted=true/);
 assert.match(src,/function animation\(t,frame\)\{\s*if\(recovering\)return/);
});

test('required startup stage timeout surfaces a retry instead of an indefinite cover',async()=>{assert.equal(await awaitM15StartupStage(Promise.resolve('ready'),'décor',100),'ready');await assert.rejects(awaitM15StartupStage(new Promise(()=>{}),'décor',8),/délai dépassé/);});
