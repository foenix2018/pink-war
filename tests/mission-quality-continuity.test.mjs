import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appendMissionQuality,missionQualityURL,selectedMissionQuality,prepareMissionQuality,readMissionQuality,rememberMissionQuality,normalizeMissionQuality,usesLightMissionArt,compactAutoCanvas} from '../dist/mission-quality.js';
import {CHAPTER_ROUTES,chapterURL,hideoutURL,hideoutRangeURL} from '../dist/hideout-state.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';

const opts=['auto','low','performance','balanced','high'];
const decode=x=>new URL(x,'https://pink-war.vercel.app/');

test('explicit quality overrides saved quality; invalid and legacy URLs fall back safely',()=>{
 assert.equal(selectedMissionQuality('?quality=ultra',{quality:'low'}),'high');
 assert.equal(selectedMissionQuality('?quality=oops',{quality:'performance'}),'performance');
 assert.equal(selectedMissionQuality('?quality=normal',{quality:'high'}),'auto');
 assert.equal(selectedMissionQuality('?quality=équilibré',{quality:'high'}),'balanced');
 assert.equal(selectedMissionQuality('',null),'auto');
 assert.equal(normalizeMissionQuality('constructor'),null);
 assert.equal(rememberMissionQuality('not-a-setting'),null);
 const params=new URLSearchParams();appendMissionQuality(params,'toString');assert.equal(params.has('quality'),false);
});

test('preparing the common menu leaves stored choices untouched and remembering updates only graphics',()=>{
 let data=JSON.stringify({quality:'high',sound:false,sensitivity:1.75,view:'third'});
 const store={getItem:()=>data,setItem:(key,val)=>{assert.equal(key,'rosee-settings');data=val;}};
 const select={value:null,options:[],ownerDocument:{createElement:()=>({})},replaceChildren(...args){this.options=args;}};
 assert.equal(prepareMissionQuality(select,'?quality=performance',store),'performance');
 assert.equal(select.value,'performance');assert.deepEqual(select.options.map(o=>o.value),opts);assert.equal(JSON.parse(data).quality,'high');
 assert.equal(rememberMissionQuality('performance',store),'performance');
 assert.deepEqual(JSON.parse(data),{quality:'performance',sound:false,sensitivity:1.75,view:'third'});
 assert.equal(readMissionQuality('',{getItem(){throw Error('Storage disabled');}}),'auto');
 assert.equal(readMissionQuality('?quality=high',{getItem:()=>'{truncated'}),'high');
 assert.deepEqual(opts.filter(usesLightMissionArt),['low','performance']);
});

test('all twenty Planque launches preserve profile, character, resume and explicit renderer',()=>{
 for(const profile of opts)for(const [chapter,path] of Object.entries(CHAPTER_ROUTES)){
  const url=decode(chapterURL(+chapter,{characterId:'lylu',renderer:'webgl',resume:true,quality:profile}));
  assert.equal(url.pathname,'/'+path);
  for(const [k,v] of Object.entries({character:'lylu',renderer:'webgl',resume:'1',autostart:'1',quality:profile}))assert.equal(url.searchParams.get(k),v);
  assert.equal(url.searchParams.has('official'),chapter==='1');
 }
 assert.equal(chapterURL(0,{quality:'performance'}),null);
 assert.equal(decode(hideoutURL({level:20,quality:'low'})).searchParams.get('quality'),'low');
 const range=decode(hideoutRangeURL({quality:'high',renderer:'webgl'}));
 assert.equal(range.searchParams.get('quality'),'high');assert.equal(range.searchParams.get('mode'),'training');
 const reload=decode(missionQualityURL('https://pink-war.vercel.app/niveau11.html?quality=low&resume=1&renderer=webgl','performance'));
 assert.equal(reload.searchParams.get('quality'),'performance');assert.equal(reload.searchParams.get('resume'),'1');assert.equal(reload.searchParams.get('renderer'),'webgl');
});

test('both renderer initialization and resize use the same canonical profile in the twenty live boot modules',()=>{
 const source=s=>readFileSync(new URL('../dist/'+s,import.meta.url),'utf8');
 for(let level=3;level<=20;level++){
  const name=({5:'ligne9'})[level]??'niveau'+level,s=source(name+'.js');
  if(level===19){
   assert.match(s,/quality=readMissionQuality\(q\)/);
   assert.match(s,/createCompatibleRenderer\([\s\S]{1,250}profile:p/);
   assert.match(s,/renderPixelRatio\(p,devicePixelRatio/);
   assert.match(s,/createPauseMenu\(/);
   continue;
  }
  assert.match(s,/const activeQuality=prepareMissionQuality\(quality,/);
  assert.match(s,/graphicsProfile\(environment,activeQuality,/);
  assert.match(s,/graphicsProfile\(\{[^\n]+?\},activeQuality\)/);
  assert.match(s,/rememberMissionQuality\(quality.value\)/);
  assert.doesNotMatch(s,/quality\.value='(?:low|normal|high)'/);
 }
 for(const name of ['m01bis-play.js','m02bis-play.js']){
  const s=source(name);assert.match(s,/vesperGraphicsProfile\(environment,readMissionQuality\(query,/);
  assert.match(s,/renderPixelRatio\(profile,devicePixelRatio/);
  assert.match(s,/createPauseGraphics\(\)/);
 }
 assert.match(source('planque.js'),/chapterURL\(level,\{[^\n]+quality:savedQuality/);
 assert.match(source('game.js'),/settings.quality=selectedMissionQuality\(location.search,settings\)/);
});
test('retained Performance is lower than Economy on iPhone, without mapping it to low',()=>{
 const env={userAgent:'Mozilla/5.0 (iPhone)',platform:'iPhone',maxTouchPoints:5};
 const perf=graphicsProfile(env,readMissionQuality('?quality=performance')),eco=graphicsProfile(env,readMissionQuality('?quality=low'));
 assert.equal(perf.pixelRatioCap,.82);assert.equal(eco.pixelRatioCap,.90);
 assert.ok(renderPixelRatio(perf,3,852,393)<renderPixelRatio(eco,3,852,393));
});

test('early campaign Auto preserves the prior compact iPhone canvas without changing explicit qualities',()=>{
 const env={userAgent:'Mozilla/5.0 (iPhone)',platform:'iPhone',maxTouchPoints:5};
 assert.equal(compactAutoCanvas(graphicsProfile(env,'auto'),'auto').pixelRatioCap,.90);
 for(const q of ['performance','balanced','high','low']){const profile=graphicsProfile(env,q);assert.equal(compactAutoCanvas(profile,q),profile);}
});
