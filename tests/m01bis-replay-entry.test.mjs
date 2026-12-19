import test from 'node:test';
import assert from 'node:assert/strict';
import {planM01Entry,chapterOneNext} from '../dist/m01bis-integration.js';
import {START,canOccupy,GREENHOUSE_END} from '../dist/m01bis-world.js';
import {recordHideoutArrival,readHideoutProfile,nextHideoutChapter} from '../dist/hideout-state.js';

const end=Object.freeze({stage:GREENHOUSE_END,x:116.48,z:-16.6,carried:{health:0}});
test('Level 1 completed elevator checkpoint chooses the real opening, not the walled final platform',()=>{
 assert.deepEqual(planM01Entry({rebuilt:end}),{checkpoint:null,completedRun:true});
 assert.ok(canOccupy(START.x,START.z,.29,false,true,false,false,false,false,false,false,false,false));
});
test('unfinished lift retries and first play keep their existing behavior',()=>{
 const midway={stage:28,x:116.4,z:-16.6};
 assert.equal(planM01Entry({rebuilt:midway}).checkpoint,midway);
 assert.deepEqual(planM01Entry({resume:'0',rebuilt:end}),{checkpoint:null,completedRun:false});
 assert.deepEqual(planM01Entry({}),{checkpoint:null,completedRun:false});
});
test('legacy migration is skipped only for confirmed old completions, not for fresh replay checkpoints',()=>{
 const old={extension:{stage:'x-fin'},checkpoint:{stage:27}};
 assert.deepEqual(planM01Entry({legacy:()=>old,legacyFinished:()=>true}),{checkpoint:null,completedRun:true});
 assert.equal(planM01Entry({legacy:()=>old}).checkpoint,old.checkpoint);
 const fresh={stage:4,x:0,z:-11};
 assert.equal(planM01Entry({rebuilt:fresh,legacy:()=>old,legacyFinished:()=>true}).checkpoint,fresh);
});
for(const hero of ['ghju','lylu']){
 test(hero+' replay keeps the separate level 2 unlock and next level navigation',()=>{
  const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  recordHideoutArrival({level:1,characterId:hero,completed:true,storage});
  assert.equal(planM01Entry({rebuilt:end}).completedRun,true);
  assert.ok(readHideoutProfile(hero,storage).completed.includes(1));
  assert.equal(nextHideoutChapter(readHideoutProfile(hero,storage)),2);
  assert.match(chapterOneNext({official:true,hero,search:new URLSearchParams('quality=low')}),new RegExp('creuset-des-cendres.html\\?character='+hero));
 });
}
