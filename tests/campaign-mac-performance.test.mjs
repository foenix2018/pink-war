import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
import {compactMissionArt} from '../dist/mission-quality.js';
import {campaignInstanceSectors} from '../dist/campaign-render-sectors.js';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
const source=s=>readFileSync(new URL('../dist/'+s,import.meta.url),'utf8');
const mac={platform:'MacIntel',userAgent:'Mozilla (Macintosh; Intel Mac OS X 15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15',maxTouchPoints:0,gpu:{}};
test('Mac Auto and Balanced select compact art before world creation on all campaign pages',()=>{
 const a=graphicsProfile(mac),b=graphicsProfile(mac,'balanced'),h=graphicsProfile(mac,'high');
 assert.equal(a.frameTargetMs,25);assert.equal(a.shadows,false);assert.equal(a.preferWebGL,false);
 assert.equal(compactMissionArt(a,'auto'),true);assert.equal(compactMissionArt(b,'balanced'),true);assert.equal(compactMissionArt(h,'high'),false);
 assert.ok(renderPixelRatio(a,2,1512,982)**2*1512*982<=720001);
 for(const [chapter,route] of Object.entries(CHAPTER_ROUTES)){
  const boot=chapter==='1'?'m01bis-play.js':chapter==='2'?'m02bis-play.js':chapter==='5'?'ligne9.js':'niveau'+chapter+'.js';
  const page=source(boot);
  assert.ok(source(route).includes(boot));
  if(chapter!=='1'&&chapter!=='2'&&chapter!=='19'){
   const set=page.indexOf('compactByDefault=compactMissionArt(profile,activeQuality)');assert.ok(set>=0&&set<page.indexOf('await createCompatibleRenderer'),boot);
  }else assert.match(page,/artQuality===.low./);
 }
});
test('partitioning is a visual-only change, keeps every transform and never disperses tiny or transparent batches',()=>{
 const matrix=(x,z)=>({elements:[0,0,0,0,0,0,0,0,0,0,0,0,x,0,z,1]});
 const a=Array.from({length:80},(_,i)=>matrix(65*Math.floor(i/20)+i%10,65*Math.floor(i/20)));
 const parts=campaignInstanceSectors(a,{size:60});
 assert.equal(parts.length,4);assert.deepEqual(parts.flat(),a);assert.equal(new Set(parts.flat()).size,a.length);
 assert.equal(campaignInstanceSectors(a.slice(0,20)).length,1);
 assert.equal(campaignInstanceSectors(a,{size:5,maxPartitions:3})[0],a);
 for(const n of [13,14,15,16,17,18,20])assert.match(source('m'+n+'-art.js'),/spatialBudget&&mat&&!mat\.transparent\?campaignInstanceSectors/);
});
test('idle views avoid tracing walls for an imaginary shot; a charged weapon still resolves on release',()=>{
 for(const page of ['ligne9',...[3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(n=>'niveau'+n)]){
  const code=source(page+'.js');assert.match(code,/firing\|\|game\.charge>0\)\)?\s*\{/);
  assert.doesNotMatch(code,/^ const aim=aimRay\(\);$/m);
 }
 assert.match(source('planque.js'),/art\.suspendExterior\(compactArmor\|\|panoramicOnly\)/);
 assert.match(source('scene.js'),/if\(rangeActive(?:&&!labActive)?\)rangeArt\.update\(sim\)/);
});

test('compact startup skips the duplicate whole-world portal warmup without removing the pooled portal meshes',()=>{
 const code=source('electric-portal.js');
 assert.match(code,/for\(let i=0;i<poolSize;i\+\+\)makeSlot\(\)/);
 assert.match(code,/if\(renderer\.frameBudget\?\.stats\(\)\.shadowsSuppressed\)return;[\s\S]*?renderer\.compileAsync/);
 assert.match(source('niveau19.js'),/const \{origin,direction\}=aimRay\(\);\s*game\.triggerHand\('left'/);
});
