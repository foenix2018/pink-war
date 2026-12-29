import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beginPrisonCapture,finishPrisonRescue,prisonCampaignURL,readPrisonRescue,prisonContinuationAllowed} from '../dist/prison-campaign-route.js';
import {beginRefugeCycle,readRefugeCycle,cycleAction,authorizeRefugeDeparture} from '../dist/refuge-mission-cycle.js';
import {readHideoutProfile} from '../dist/hideout-state.js';
import {buildCards} from '../dist/story-map-model.js';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('N13 capture preserves the operation, then LYLU rescues GHJU and returns original hero',()=>{
 for(const h of ['ghju','lylu']){
  const storage=mem(),search='?source=campaign&quality=high&renderer=webgl';
  beginRefugeCycle(h,{level:13,storage});
  for(const [a,v] of [['suit',6],['weapon',2],['sphere',true],['brief',13]])cycleAction(h,a,v,{storage});
  assert.ok(authorizeRefugeDeparture(h,{level:13,suit:6,weapon:2,storage}));
  assert.equal(beginPrisonCapture(h,{storage,search}).replay,false);
  assert.equal(readRefugeCycle(h,storage).phase,'deployed');
  assert.equal(prisonContinuationAllowed(h,storage),true);
  assert.equal(readHideoutProfile(h,storage).completed.includes(13),true);
  const u=new URL(prisonCampaignURL(h,search,{storage}), 'https://test.example');
  assert.equal(u.pathname,'/interlude-prix-du-choix.html');assert.equal(u.searchParams.get('character'),'lylu');assert.equal(u.searchParams.get('returnCharacter'),h);
  const end=finishPrisonRescue(h,{storage,search:u.search});assert.match(end,/planque.html/);
  assert.equal(readPrisonRescue(h,storage).completed,true);assert.equal(readRefugeCycle(h,storage).phase,'returning');assert.equal(readHideoutProfile(h,storage).completed.includes(14),false);
 }
});
test('replay/creator bypass does not alter campaign',()=>{
 for(const search of ['?source=replay','?source=campaign&creator=play','?source=campaign&debug=1']){
  const storage=mem();assert.equal(beginPrisonCapture('ghju',{storage,search}).replay,true);
  assert.equal(readPrisonRescue('ghju',storage),null);assert.match(finishPrisonRescue('ghju',{storage,search}),/index.html/);
 }
});
test('extra interlude between chapters 13 and 14; Interlude III unchanged; N13 suspends gameplay',()=>{
 const cards=buildCards(undefined,{interlude:true,signature:true,counterattack:true,prison:true});
 const i=cards.findIndex(c=>c.key==='prix-du-choix');
 assert.ok(i>0);assert.equal(cards[i-1].map.n,13);assert.equal(cards[i+1].map.n,14);
 assert.ok(cards.some(c=>c.key==='ordre-contre-attaque'));
 assert.match(src('niveau13.js'),/beginPrisonCapture\(characterId/);
 assert.match(src('niveau13.js'),/if\(captureRoute\)\{if\(capture/);
 assert.match(src('niveau13.js'),/capture.start\(\{sound:false\}\)/);
});
