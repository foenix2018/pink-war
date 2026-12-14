import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {graphicsProfile,renderPixelRatio,vesperGraphicsProfile} from '../dist/renderer-policy.js';
import {installRenderBudget} from '../dist/render-budget.js';
import {compactMissionArt,rememberMissionQuality,readMissionQuality,missionQualityURL} from '../dist/mission-quality.js';

const tablet={userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',platform:'Win32',maxTouchPoints:10,gpu:{}};
test('le PC tactile reçoit un plafond 3D sans modifier le PC classique ou le casque',()=>{
 const auto=graphicsProfile(tablet,'auto'),fast=graphicsProfile(tablet,'performance'),balanced=graphicsProfile(tablet,'balanced'),high=graphicsProfile(tablet,'high');
 assert.equal(auto.tablet,true);assert.equal(auto.phone,false);assert.equal(auto.antialias,false);
 assert.equal(vesperGraphicsProfile(tablet,'auto').preferWebGL,true);
 assert.equal(vesperGraphicsProfile(tablet,'auto',{renderer:'webgpu'}).preferWebGL,false);
 assert.equal(auto.maxPixels,610000);assert.equal(fast.maxPixels,450000);assert.equal(balanced.maxPixels,800000);
 assert.ok(compactMissionArt(auto,'auto'));assert.ok(!compactMissionArt(high,'high'));assert.ok(high.maxPixels>balanced.maxPixels);
 assert.equal(graphicsProfile({...tablet,maxTouchPoints:0},'auto').maxPixels,2400000);
 assert.equal(graphicsProfile({...tablet,userAgent:tablet.userAgent+' OculusBrowser'},'auto').tablet,false);
 assert.ok(renderPixelRatio(fast,1.25,1920,1080)<renderPixelRatio(auto,1.25,1920,1080));
});
test('changer de qualité ne redimensionne que le tampon 3D et respecte la préférence des ombres',()=>{
 let ratio=1,w=0,h=0,grade=true;
 const r={shadowMap:{enabled:true},domElement:{ownerDocument:{defaultView:{devicePixelRatio:1.25}}},
  fpsPresentation:{stats:()=>({enabled:grade}),setEnabled:x=>{grade=x;}},
  setPixelRatio:x=>{ratio=x;},getPixelRatio:()=>ratio,
  setSize:(x,y)=>{w=x;h=y;},render(){},xr:{isPresenting:false}};
 const budget=installRenderBudget(r,graphicsProfile(tablet,'auto'),()=>0);
 r.setSize(1600,900,false);
 budget.setLiveProfile(graphicsProfile(tablet,'performance'));
 assert.equal(ratio,Math.sqrt(450000/(1600*900)));assert.deepEqual([w,h],[1600,900]);
 const s={isScene:true},cam={isPerspectiveCamera:true};
 r.render(s,cam);assert.equal(grade,false);assert.equal(r.shadowMap.enabled,false);
 budget.configure(graphicsProfile(tablet,'auto'));
 r.setPixelRatio(1.25);assert.equal(budget.quality(),'performance');assert.equal(ratio,Math.sqrt(450000/(1600*900)));
 budget.setLiveProfile(graphicsProfile(tablet,'high'));
 r.render(s,cam);assert.equal(grade,true);assert.equal(r.shadowMap.enabled,true);
 assert.equal(budget.stats().liveQuality,'high');
});
test('le choix unique est mémorisé sans toucher au son ou à la reprise de partie',()=>{
 let value='{"sound":false,"sensitivity":0.65}';
 const storage={getItem:()=>value,setItem:(_,v)=>{value=v;}};
 rememberMissionQuality('performance',storage);
 assert.deepEqual(JSON.parse(value),{sound:false,sensitivity:.65,quality:'performance'});
 assert.equal(readMissionQuality('',storage),'performance');
 const u=new URL(missionQualityURL('https://example.test/niveau17.html?resume=1&character=lylu','performance'));
 assert.deepEqual(Object.fromEntries(u.searchParams),{resume:'1',character:'lylu',quality:'performance'});
 for(const file of ['fracture-menu','m01bis-play','m02bis-play'])assert.match(readFileSync(new URL('../dist/'+file+'.js',import.meta.url),'utf8'),/createPauseGraphics/);
});
