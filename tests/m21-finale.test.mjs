import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {m21ReachedExit,m21UpperCaveFloor,M21_UPPER_CAVE_EXIT as exit} from '../dist/m21-upper-cave.js';
import {createSablesRecit} from '../dist/m21-recit.js';
import {missionReturnURL,readRefugeCycle,cycleKey} from '../dist/refuge-mission-cycle.js';
const source=readFileSync(new URL('../dist/niveau21.js',import.meta.url),'utf8');
const enabled={phase:'gallery',step:7,egressOpened:true,doorOpen:true};
const point=(x,z)=>({x,z,elevation:m21UpperCaveFloor(x,z)});
test('The whole walkable final balcony validates (including its edges, beyond the old 1.9 m radius)',()=>{
 for(const z of [84.9,85,86.9,88.6,89])for(const x of [-3.6,-1,.8,2]){
  const p=point(x,z);assert.notEqual(p.elevation,null);assert.equal(m21ReachedExit(p,enabled),true);
 }
 assert.equal(m21ReachedExit({x:exit.x,z:exit.z,elevation:exit.y},enabled),true);
});
test('Before the relay, behind closed door, earlier corridor, wrong floor and off the balcony cannot validate',()=>{
 const p=point(-1,87);
 for(const opts of [{phase:'surface'},{phase:'descent'},{step:6},{egressOpened:false},{doorOpen:false}])assert.equal(m21ReachedExit(p,{...enabled,...opts}),false);
 for(const q of [point(-.52,82.4),{x:0,z:87,elevation:0},{x:8,z:87,elevation:12.22},{x:-1,z:90,elevation:12.25},{...p,elevation:p.elevation+3},{...p,x:NaN}])assert.equal(m21ReachedExit(q,enabled),false);
});
function runtime(hero='ghju',options={}){
 const writes=new Map([[cycleKey(hero),JSON.stringify({version:1,level:8,beat:'sables-muets',phase:'deployed',suit:6,weapon:2,sphere:true,brief:true})]]);
 const storage={getItem:k=>writes.get(k)||null,setItem:(k,v)=>writes.set(k,v)};
 const recit=createSablesRecit(hero),nextChapter={href:'./niveau9.html'},status=[],pings=[],dialogs=[];
 const env={recit,hero,phase:'gallery',step:7,egressOpened:true,exitReached:false,card:true,bulkhead:true,scanFound:true,noxPlan:true,appels:true,finAttendue:false,reading:false,running:true,paused:false,hack:null,silence:false,mineReader:{active:false},game:{time:0,player:point(2,88.6),weaponIndex:2,nano:{profile:{equippedSuit:6}}},gallery:{isDoorOpen:()=>true},upperCaveKit:{m21ReachedExit},speaker:'Gaby',fromCampaign:true,saveKey:'pink-war-sables-radio-'+hero,save:(k,v)=>storage.setItem(k,v),hud:{setObjective:x=>status.push(x)},ping:x=>pings.push(x),showInterludeEnd:()=>{dialogs.push(true);env.finAttendue=false},nextChapter,missionReturnURL:(h,o)=>missionReturnURL(h,{...o,storage,search:'?route=campaign&quality=high&renderer=webgl'}),...options};
 const part=(first,last)=>source.slice(source.indexOf(first),source.indexOf(last,source.indexOf(first)));
 vm.createContext(env);
 vm.runInContext(part('function stateWrite(){','function closeInterlude(){')+part('function finishEscape(){',"nextChapter.addEventListener('click'")+part('function near(){','function toggleLamp(){')+part('function scenes(p){','function openArchiveTerminal(){'),env);
 return {env,writes,storage,status,pings,dialogs,nextChapter};
}
test('Real frame logic saves success immediately even during queued radio, for both heroes; R1/touch context can continue immediately; debrief opens when speech ends',()=>{
 for(const hero of ['ghju','lylu']){
  const {env,writes,storage,nextChapter,status,dialogs}=runtime(hero);
  env.recit.jouer('libres');
  env.scenes(env.game.player);
  const saved=JSON.parse(writes.get('pink-war-sables-radio-'+hero));
  assert.equal(saved.completed,true);assert.equal(saved.exitReached,true);assert.equal(saved.noxPlan,true);assert.equal(saved.step,7);
  assert.equal(readRefugeCycle(hero,storage).phase,'returning');assert.equal(readRefugeCycle(hero,storage).suit,6);
  assert.match(nextChapter.href,/planque.html\?character=/);assert.match(nextChapter.href,/quality=high/);
  assert.match(status.at(-1).detail,/Interlude réussi/);
  assert.deepEqual(Array.from(env.near()),['cave-exit','Interlude réussi · Continuer']);
  assert.equal(env.finishEscape(),false);assert.equal(env.recit.vues.filter(x=>x==='reponse').length,1);
  for(let i=1;i<=200;i++){env.game.time=i;env.scenes(env.game.player);}
  assert.equal(dialogs.length,1);
 }
});
test('No victory or custody transition outside the real exit, and opening archives no longer marks mission returning',()=>{
 const {env,writes,storage}=runtime('ghju',{step:6});
 env.scenes(env.game.player);
 assert.equal(writes.has('pink-war-sables-radio-ghju'),false);assert.equal(readRefugeCycle('ghju',storage).phase,'deployed');
 const archive=source.slice(source.indexOf('function openArchiveTerminal(){'),source.indexOf('function copyArchive(){'));
 assert.doesNotMatch(archive,/missionReturnURL/);
 assert.match(source,/if\(exitReached\)showInterludeEnd\(\);/);
});
test('The campaign gate sees the saved success and unlocks chapter 9 without a separate completion flag',()=>{
 const {env,storage}=runtime('ghju');
 // Use the actual pending-beat logic with the already-completed chapter 8 as input.
 const src=readFileSync(new URL('../dist/campaign-pending-beat.js',import.meta.url),'utf8');
 const gate=vm.createContext({heroes:['ghju','lylu'],CAMPAIGN_BEATS:[{key:'sables-muets',before:9}],nextStoryChapter:()=>9,chapterStateOf:()=> 'unplayed'});
 vm.runInContext(src.slice(src.indexOf('function json('),src.indexOf('export function campaignBeatURL')).replace('export function pendingCampaignBeat','function pendingCampaignBeat'),gate);
 assert.equal(gate.pendingCampaignBeat({},storage).key,'sables-muets');
 env.scenes(env.game.player);
 assert.equal(gate.pendingCampaignBeat({},storage),null);
});
