import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {xrStickMotion,createXRStickMotion,xrTravelSpeed} from '../dist/xr-stick-motion.js';
import {createXRFrameBudget,bindXRFrameBudget} from '../dist/xr-frame-budget.js';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {installRenderBudget} from '../dist/render-budget.js';
import {ArenaGame} from '../dist/game-logic.js';

test('le stick Quest accélère progressivement jusqu’au sprint, sans gâchette',()=>{
 const gameSpeed=m=>Math.hypot(m.x,m.z)*xrTravelSpeed(2.2,4.8,m.runBlend,m.sprintGrip);
 const samples=[0,.12,.26,.45,.57,.65,.76,.9,1].map(n=>xrStickMotion([0,0,0,-n]));
 assert.equal(gameSpeed(samples[0]),0);assert.equal(gameSpeed(samples[1]),0);
 for(let i=2;i<samples.length;i++)assert.ok(gameSpeed(samples[i])>gameSpeed(samples[i-1]));
 assert.equal(samples[3].sprint,false);assert.equal(samples.at(-1).sprint,true);
 assert.equal(gameSpeed(samples.at(-1)),4.8);
 assert.equal(xrStickMotion([0,-1]).runBlend,1);
 assert.equal(xrStickMotion([0,0,1,0]).runBlend,0);
 assert.equal(xrStickMotion([0,0,0,1]).runBlend,0);
 assert.equal(xrTravelSpeed(2.2,4.8,1,true,true),2.2);
});
test('retour au neutre après pause ou perte de suivi ; aucune ruée involontaire',()=>{
 const stick=createXRStickMotion(),full=[0,0,0,-1],center=[0,0,0,0];
 assert.equal(stick.read(full).z,0);
 stick.read(center);assert.equal(stick.read(full).sprint,true);
 assert.equal(stick.read(full,{tracked:false}).z,0);
 assert.equal(stick.read(full).z,0);
 stick.read(center);assert.equal(stick.read(full).z,-1);
 stick.reset();assert.equal(stick.read(full).z,0);
});
test('la simulation réelle parcourt plus de distance lorsque le stick avance davantage',()=>{
 const travel=pressure=>{
  const g=new ArenaGame();g.nextWave=Infinity;g.toSpawn=0;g.enemies.length=0;g.obstacles.length=0;
  const z=g.player.z, m=xrStickMotion([0,0,0,-pressure]);
  for(let i=0;i<60;i++)g.step(1/60,{x:m.x,z:m.z,xrRunBlend:m.runBlend,xrSprintGrip:m.sprintGrip,sprint:m.sprint,yaw:0});
  return z-g.player.z;
 };
 const distances=[0,.33,.62,.85,1].map(travel);
 for(let i=1;i<distances.length;i++)assert.ok(distances[i]>distances[i-1],String(distances));
 assert.ok(distances.at(-1)>3.8, String(distances));
});
test('iPhone, Dell et Mac M2 restent en haute qualité même si le tampon doit baisser',()=>{
 const envs=[{userAgent:'Mozilla (iPhone)',platform:'iPhone',maxTouchPoints:5},
  {userAgent:'Macintosh Intel Mac OS X',platform:'MacIntel'},
  {userAgent:'Windows NT 10.0',platform:'Win32',maxTouchPoints:10}];
 for(const env of envs){
  const p=graphicsProfile(env,'high');assert.equal(p.artQuality,'high');assert.ok(p.detailAdaptive);
  let t=0,ratio=1,grade=true;
  const r={shadowMap:{enabled:true},fpsPresentation:{stats:()=>({enabled:grade}),setEnabled:v=>{grade=v;}},getPixelRatio:()=>1,setPixelRatio:v=>{ratio=v;},render(){}};
  const frame=installRenderBudget(r,p,()=>t);const scene={isScene:true},cam={isPerspectiveCamera:true};
  for(let i=0;i<250;i++){t+=24+18*ratio;r.render(scene,cam);}// la carte graphique limite : réduire l'image l'accélère
  assert.ok(ratio<1&&ratio>=p.frameMinimumScale);assert.equal(frame.stats().quality,'high');assert.equal(grade,true);assert.equal(r.shadowMap.enabled,true);
  for(let i=0;i<300;i++){t+=14;r.render(scene,cam);}
  assert.ok(ratio>p.frameMinimumScale);
 }
 const quest=graphicsProfile({userAgent:'OculusBrowser Quest 3'},'high');
 assert.equal(quest.headset,true);assert.equal(quest.detailAdaptive,false);
});
test('Quest : la netteté périphérique se rétablit après une amélioration durable de cadence',()=>{
 const b=createXRFrameBudget({initial:.55});let t=0;
 for(let i=0;i<170;i++){t+=1000/55;b.tick(t,90);}
 assert.ok(b.stats().foveation>.55);
 const crowded=b.stats().foveation;
 for(let i=0;i<640;i++){t+=1000/90;b.tick(t,90);}
 assert.ok(b.stats().foveation<crowded);
 assert.ok(b.stats().foveation>=.43);
 for(let i=0;i<200;i++){t+=24;b.tick(t,90,false);}
 assert.equal(b.tick(t+16,90),null);
 let frames=0;const cb=bindXRFrameBudget({xr:{}},{frameRate:72},()=>{frames++;});
 for(let i=0;i<120;i++)cb(i*22,{});
 assert.equal(frames,120);
});
test('le facteur analogique est branché sur les missions et les modes XR réels',()=>{
 const text=name=>readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
 for(const n of [3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20])assert.match(text('niveau'+n),/xrRunBlend:/);
 for(const n of ['m01bis-play','m02bis-play'])assert.match(text(n),/xrTravelSpeed\(2.9,4.6,controls.runBlend/);
 for(const n of ['game','planque','ligne9','couronne-helix'])assert.match(text(n),/xrRunBlend:/);
});
