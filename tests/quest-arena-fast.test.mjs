import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isMetaQuest} from '../dist/quest-render-budget.js';

const read=(name)=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const gameSource=read('game.js'), sceneSource=read('scene.js'), fortressSource=read('arena-fortress.js');
const rangeStart=sceneSource.indexOf('  let rangeArt=null;'), rangeEnd=sceneSource.indexOf('\n  let campaignActive=',rangeStart);
const rangeCode=sceneSource.slice(rangeStart,rangeEnd);

// Exercise the actual startup body, mocked only at DOM, graphics and engine boundaries.
const gameBootStart=gameSource.indexOf("  const startInRange=boot?.intent==='play'");
const gameBootEnd=gameSource.indexOf("  window.__PINKWAR = ",gameBootStart);
const bootFromGame=Object.getPrototypeOf(async function(){}).constructor(
 'boot','selectedMode','navigator','isMetaQuest','createScene',
 'const noop=()=>{}, location={search:""}, map={};const $=id=>map[id]??={};const character={id:"lylu"},settings={quality:"auto"},window={};let world,game;const ArenaGame=class{};const armed=x=>x,setLoadingProgress=noop,wireRobotShutdownAudio=noop,selectMode=noop;'+
 gameSource.slice(gameBootStart,gameBootEnd)+'\nreturn {rangePrepared:!!world.rangeArt,visible:!$("loading-screen").hidden};'
);
test('Quest VR arena launch never blocks the permission UI on flat-screen shader warmup',async()=>{
 const calls=[];const create=async(canvas,quality,force,character,options)=>{
  calls.push({force,character,options});
  return {backend:'webgl',lobby(){},setCharacter(){},obstacles:[],async warm(){calls.push('compile')},render(){calls.push('render')}};
 };
 const res=await bootFromGame({intent:'vr'},'arena',{userAgent:'Mozilla/5.0 Quest 3 OculusBrowser/40'},isMetaQuest,create);
 assert.deepEqual(calls,[{force:true,character:'lylu',options:{startInRange:false,fastArena:true}}]);
 assert.equal(res.visible,false);
});
test('desktop VR arena keeps the prior flat warmup, Quest training is unaffected', async()=>{
 for(const [mode,userAgent,expected] of [['arena','Chrome/130',false],['training','Quest 3 OculusBrowser/40',false]]){
  const calls=[];const create=async(canvas,quality,force,character,options)=>{
   assert.equal(force,expected); assert.equal(options.fastArena,false);
   return {backend:'webgl',lobby(){},setCharacter(){},obstacles:[],async warm(){calls.push('compile')},render(){calls.push('render')}};
  };
  await bootFromGame({intent:'vr'},mode,{userAgent},isMetaQuest,create);
  assert.deepEqual(calls,['compile','render']);
 }
});
test('Quest arena defers the shooting range and initializes it exactly once on demand',()=>{
 const make=new Function('fastArena','startInRange','createShootingRangeArt','const T={},scene={},profile={headset:fastArena};'+rangeCode+'\nreturn {ensureRange,get range(){return rangeArt},rangeObstacles};');
 let builds=0;
 const build=()=>{builds++;return {obstacles:['actual-range-obstacle']}};
 const scene=make(true,false,build);
 assert.equal(scene.range,null);assert.equal(builds,0);
 scene.ensureRange();scene.ensureRange();assert.equal(builds,1);
 assert.deepEqual(scene.rangeObstacles,['actual-range-obstacle']);
 assert.ok(make(false,false,build).range);assert.equal(builds,2);
 assert.ok(make(true,true,build).range);assert.equal(builds,3);
});
test('Quest arena preserves the combat layout and construction while cutting ambient budget',()=>{
 const values=(q)=>new Function('immersiveEconomy','low', 'return ['+[
  fortressSource.match(/n=(immersiveEconomy\?168:low\?500:1500)/)[1],
  fortressSource.match(/i<\((immersiveEconomy\?14:38)\)/)[1],
  fortressSource.match(/i<\((immersiveEconomy\?1:low\?2:3)\)/)[1],
  fortressSource.match(/i<\((immersiveEconomy\?1:2)\)/)[1],
 ].join(',')+'];')(q,q);
 assert.deepEqual(values(false),[1500,38,3,2]);
 assert.deepEqual(values(true),[168,14,1,1]);
 assert.match(fortressSource,/for\(const o of ARENA_COMBAT_LAYOUT\)/);
 assert.match(fortressSource,/for\(const t of ARENA_TURRETS\)/);
});
