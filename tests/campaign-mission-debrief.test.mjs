import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionDebriefCopy} from '../dist/mission-debrief-copy.js';
import {CHAPTER_ROUTES,hideoutURL} from '../dist/hideout-state.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('each of the 20 campaign chapters has a short, dedicated three-part report',()=>{
 const titles=[];
 for(const raw of Object.keys(CHAPTER_ROUTES)){
  const level=Number(raw);
  for(const hero of ['ghju','lylu']){
   const c=missionDebriefCopy(level,{characterId:hero,choice:'proof'});
   assert.ok(c?.title&&c.summary&&c.learned&&c.next,raw);
   assert.ok((c.summary+' '+c.learned+' '+c.next).split(/\s+/).length<=59,raw);
   assert.doesNotMatch(JSON.stringify(c),/\{(?:other|unit)\}/);
   if(hero==='ghju')titles.push(c.title);
  }
 }
 assert.equal(new Set(titles).size,20);
 assert.equal(missionDebriefCopy(21),null);
 assert.notEqual(missionDebriefCopy(3,{characterId:'ghju'}).learned,missionDebriefCopy(3,{characterId:'lylu'}).learned);
 assert.match(missionDebriefCopy(13).learned,/restent scellées/);
 assert.doesNotMatch(JSON.stringify(missionDebriefCopy(20)),/pixels|laser/i);
});

test('level 2 keeps its two possible outcomes, before the debrief',()=>{
 assert.equal(missionDebriefCopy(2),null);
 assert.notEqual(missionDebriefCopy(2,{choice:'proof'}).summary,missionDebriefCopy(2,{choice:'escort'}).summary);
 const t=source('story-chapters.js');
 assert.match(t,/onDecide\?\.\(choice\)/);assert.match(t,/addHideoutDebrief\(host,\{level:2,characterId,game,choice\}\)/);
 assert.doesNotMatch(t,/REJOUER LE NIVEAU 2/);
});

test('all production finishes call the shared sheet; epilogue is a separate story beat',()=>{
 const routes=Array.from({length:20},(_,i)=>i===0?'vesper-combat':i===1?'level2-test':i===4?'ligne9':'niveau'+(i+1));
 for(const [i,name] of routes.entries()){
  const body=source(name+'.js');
  if(i===0)assert.match(body,/attachCampaignStory\(dialog,\{level:1/);
  else if(i===1)assert.match(body,/showChapter2Finale\(\{/);
  else assert.match(body,new RegExp('addHideoutDebrief\\([^;]*?level:'+String(i+1)+'[,}]'));
 }
 assert.match(source('niveau20.js'),/if\(!xr\?\.active&&!params\.has\('aerial'\)\)void openEpilogue\(\)/);
 assert.match(source('niveau20.js'),/!mission\.inSilence&&!mission\.farewell\.active\)playWorldControl/);
 const sheet=source('hideout-links.js');
 assert.equal([...sheet.matchAll(/link=node\(doc,'a'/g)].length,1);
 assert.match(sheet,/home=node\(doc,'a','Accueil'\)/);
 assert.match(sheet,/Mara Voss · AEGIS/);
 assert.match(sheet,/background-image:none!important/);
 assert.match(sheet,/recordHideoutArrival\(\{level,characterId,game,choice,completed:true\}\)/);
 assert.match(hideoutURL({level:5,characterId:'lylu',entrance:'mission',renderer:'webgl',quality:'performance'}),/character=lylu.*renderer=webgl.*from=5.*entrance=mission.*quality=performance/);
 assert.doesNotMatch(hideoutURL({level:20,entrance:'mission'}),/entrance=mission/);
});
