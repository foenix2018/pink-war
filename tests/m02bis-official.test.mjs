import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {M02_CAMPAIGN_KEY,M02_CHOICE,M02_PREVIEW_KEY,readM02CampaignCheckpoint,readM02CampaignChoice,validateM02CampaignSave} from '../dist/m02-campaign-checkpoint.js';
import {M02_CHECKPOINT_KEY} from '../dist/m02-checkpoint-index.js';
import {chapterURL,HIDEOUT_KEY,freshHideoutProfile,LOADOUT_REVISION} from '../dist/hideout-state.js';
import {readCampaignCheckpoint} from '../dist/campaign-progress.js';
import {creusetNextURL} from '../dist/m01-creuset-route.js';
import {finishM02Campaign,prepareM02CampaignCombat,writeM02Changes} from '../dist/m02-campaign-state.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {freshNanoProfile,NANO_STORAGE_PREFIX} from '../dist/nano-forge.js';
import {showBisXRFinale} from '../dist/m02bis-finale.js';

const mem=(seed={},fail=null)=>{const m=new Map(Object.entries(seed));return {
 getItem:k=>m.get(k)??null,setItem(k,v){if(fail===k)throw Error('quota');m.set(k,v);},removeItem:k=>m.delete(k),dump:()=>Object.fromEntries(m)
};};
const raw=(hero,stage='x-fin',extras={})=>JSON.stringify({version:2,characterId:hero,stage,...extras});
const atDock=hero=>({version:1,hero,x:40,z:-88.8,y:0,yaw:0,stage:21,seenIntro:true,patrolCleared:true});

test('one campaign destination with query-preserving legacy redirects and no old renderer',()=>{
 assert.match(chapterURL(2,{characterId:'lylu',resume:true,renderer:'webgl',quality:'low'}),/^\.\/niveau2\.html\?character=lylu.*resume=1.*renderer=webgl/);
 assert.match(creusetNextURL('ghju','renderer=webgl'),/niveau2\.html/);
 assert.ok(existsSync('dist/niveau2.html'));
 assert.equal(existsSync('dist/level2-test.js'),false);
 const {redirects}=JSON.parse(readFileSync('vercel.json'));
 assert.ok(redirects.some(r=>r.source==='/level2-test.html'&&r.destination==='/niveau2.html'));
 assert.ok(redirects.some(r=>r.has?.find(v=>v.key==='chapter'&&v.value==='2')&&r.destination==='/niveau2.html'));
});

test('campaign imports all 16 supported classic cases separately, never consumes preview saves',()=>{
 const cases=[['x-arrivee',0],['x-dispensaire',1],['x-radio',3],['x-radio',5,{done:['batterie']}],['x-eclaireurs',7],['x-grille',8],
  ...[0,1,2,3].map((n)=>['x-rue',10+n,{streetStage:n}]),['x-tour',15],['x-badge',16],['x-coffre',17],['x-manifeste',18],['x-quai',19],['x-fin',21]];
 for(const hero of ['ghju','lylu']){
  for(const [old,stage,extra] of cases){
   const key=M02_CHECKPOINT_KEY+hero,legacy=raw(hero,old,{health:61,...extra});
   const storage=mem({[key]:legacy,[M02_PREVIEW_KEY+hero]:JSON.stringify({...atDock(hero),stage:22,choice:'proof'})});
   const s=readCampaignCheckpoint(2,hero,storage);
   assert.equal(s?.stage,stage,old);assert.equal(s?.kit?.health,61);assert.equal(s?.choice,null);
   assert.equal(storage.getItem(key),legacy);assert.equal(storage.getItem(M02_CAMPAIGN_KEY+hero),null);
  }
  assert.equal(readM02CampaignCheckpoint(hero,mem({[M02_PREVIEW_KEY+hero]:JSON.stringify(atDock(hero))})),null);
 }
});

test('official checkpoint restores equipped armor, actual enemies, and carried kit without changing other hero',()=>{
 const hero='lylu',p=freshHideoutProfile();
 p.loadoutRevision=LOADOUT_REVISION;p.pendingLevel=2;p.preparedAt=9;p.recharged=true;p.activeLoadout={level:2,slots:[0,8],selected:8};p.owned=[0,8];
 const profile={...freshNanoProfile(),suitStage:3,equippedSuit:3,discovered:['tenue-2','tenue-3']};
 const storage=mem({[HIDEOUT_KEY+hero]:JSON.stringify(p),[NANO_STORAGE_PREFIX+hero]:JSON.stringify(profile),[HIDEOUT_KEY+'ghju']:'unchanged'});
 let stage=7;
 const encounter=createMarketEncounter({T,hero,scene:new T.Scene(),stage:()=>stage});
 assert.equal(encounter.game.enemies.length,3);
 const prep=prepareM02CampaignCombat(encounter.game,hero,storage);
 assert.equal(encounter.game.suitStage,3);assert.equal(encounter.game.player.jetpackEnabled,true);
 assert.equal(prep.kit.weaponIndex,8);assert.ok(prep.kit.slots.includes(8));
 assert.equal(JSON.parse(storage.getItem(HIDEOUT_KEY+hero)).pendingLevel,2);
 assert.equal(writeM02Changes(storage,prep.writes),true);prep.useStorage();
 assert.equal(JSON.parse(storage.getItem(HIDEOUT_KEY+hero)).pendingLevel,null);
 assert.equal(storage.getItem(HIDEOUT_KEY+'ghju'),'unchanged');
});

test('both endings record per hero, keep earlier saves and advancement, retry quota safely',()=>{
 const legacy=raw('ghju');
 const furthest={...freshHideoutProfile(),completed:[1,3,4],lastChapter:5,health:72};
 const storage=mem({[M02_CHECKPOINT_KEY+'ghju']:legacy,[HIDEOUT_KEY+'ghju']:JSON.stringify(furthest),'pink-wars-last-cleared':'4'});
 for(const [hero,choice] of [['ghju','escort'],['lylu','proof']]){
  const snap=atDock(hero);
  assert.equal(finishM02Campaign({hero,choice,snapshot:{...snap,stage:19},storage}),null);
  const result=finishM02Campaign({hero,choice,snapshot:snap,storage,search:'?renderer=webgl&quality=low'});
  assert.equal(result?.next,'./niveau3.html?character='+hero+'&renderer=webgl&quality=low');
  assert.equal(readM02CampaignChoice(hero,storage),choice);
  assert.equal(readM02CampaignCheckpoint(hero,storage)?.stage,22);
 }
 assert.equal(readM02CampaignChoice('ghju',storage),'escort');assert.equal(storage.getItem(M02_CHECKPOINT_KEY+'ghju'),legacy);
 assert.equal(JSON.parse(storage.getItem(HIDEOUT_KEY+'ghju')).lastChapter,5);
 assert.equal(storage.getItem('pink-wars-last-cleared'),'4');
 const broken=mem({[M02_CAMPAIGN_KEY+'ghju']:JSON.stringify(atDock('ghju'))},HIDEOUT_KEY+'ghju');
 const before=broken.dump();
 assert.equal(finishM02Campaign({hero:'ghju',choice:'escort',snapshot:atDock('ghju'),storage:broken}),null);
 assert.deepEqual(broken.dump(),before);
 assert.equal(validateM02CampaignSave({...atDock('ghju'),stage:22},'ghju'),null);
});

test('XR choices and recap stay in the active headset until departing for chapter 3',async()=>{
 for(const [hero,choice,i] of [['ghju','escort',0],['lylu','proof',1]]){
  let panel,exits=0,chosen=[],url=null;
  const xr={showJournal:p=>panel=p,async exit(){exits++;}};
  showBisXRFinale(xr,{hero,search:'?quality=low',onChoice:key=>{chosen.push(key);return true;},navigate:v=>url=v});
  assert.equal(panel.dismissible,false);assert.equal(panel.choices.length,2);
  panel.choices[i].action();
  assert.deepEqual(chosen,[choice]);assert.equal(exits,0);
  assert.match(panel.choices[0].label,/CHAPITRE 3/);
  assert.match(panel.lines.at(-1),/convoi 02/);
  assert.doesNotMatch(panel.lines.join(' '),/Secteur Zéro|Sables muets/);
  panel.choices[0].action();await Promise.resolve();
  assert.equal(exits,1);assert.equal(url,'./niveau3.html?character='+hero+'&quality=low&vr=1');
 }
});

test('Gold Master handoff: N2 cannot skip chapters 3–8, and VR/graphics survive without debug flags',async()=>{
 const {m02bisNextChapter}=await import('../dist/m02bis-journey.js');
 const {sablesCampaignURL,sablesChapter9URL}=await import('../dist/m21-campaign-route.js');
 const u=new URL(m02bisNextChapter('lylu','?renderer=webgl&quality=high&vr=1&debug=1&resume=0'),'https://game.test');
 assert.equal(u.pathname,'/niveau3.html');assert.equal(u.searchParams.get('character'),'lylu');assert.equal(u.searchParams.get('vr'),'1');
 assert.equal(u.searchParams.get('debug'),null);assert.equal(u.searchParams.get('resume'),null);
 const storage=mem();
 const next=finishM02Campaign({hero:'lylu',choice:'escort',snapshot:atDock('lylu'),storage,search:'?renderer=webgl&quality=high&vr=1'});
 assert.equal(next?.next,m02bisNextChapter('lylu','?renderer=webgl&quality=high&vr=1'));
 const finale=readFileSync('dist/m02bis-finale.js','utf8');
 assert.match(finale,/next\.href=mandatory\|\|m02bisNextChapter\(hero,location\.search\)/);
 assert.match(finale,/copy\.summary,copy\.learned,copy\.next/);
 assert.doesNotMatch(finale,/sablesCampaignURL|SABLES_N02_LEAD/);
 const links=readFileSync('dist/hideout-links.js','utf8');
 assert.match(links,/level===8\?sablesCampaignURL\(characterId,location\.search\)/);
 assert.match(sablesCampaignURL('lylu',''),/^\.\/niveau21\.html\?/);
 assert.match(sablesChapter9URL('lylu',''),/^\.\/niveau9\.html\?/);
});
