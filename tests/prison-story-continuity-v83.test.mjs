import test from 'node:test';
import assert from 'node:assert/strict';
import {prisonStoryStatus,prisonHistorySuffix} from '../dist/prison-story-continuity.js';
import {historyForHero} from '../dist/hideout-state.js';
import {briefingFor,refugeBriefingFor} from '../dist/mission-briefing.js';
import {linesFor as m14} from '../dist/m14-story.js';
import {ENDING as end13} from '../dist/m13-story.js';
import {prisonKey,beginPrisonCapture,prisonCampaignURL,prisonContinuationAllowed,finishPrisonRescue,readPrisonRescue} from '../dist/prison-campaign-route.js';
import {pendingCampaignBeat,campaignBeatURL} from '../dist/campaign-pending-beat.js';
import {cycleKey,readRefugeCycle,cycleAction} from '../dist/refuge-mission-cycle.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),dump:()=>[...m.entries()]};};
const use=s=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value:s});
const progress=n=>Object.fromEntries(Array.from({length:20},(_,i)=>[i+1,{state:i+1<=n?'completed':'unplayed'}]));
const profile={completed:[13]};const journal=s=>historyForHero(profile,s)[0].text;const brief=()=>refugeBriefingFor({level:14,beat:'chapter'},'ghju').text;
const intro=()=>m14('intro','lylu').map(x=>x.text).join(' ');
test('Legacy/unknown save: no invented rescue, no spoilers, unchanged N14 objective',()=>{
 const s=storage();use(s);assert.equal(prisonStoryStatus(s),'unknown');assert.equal(prisonHistorySuffix(s),'');
 assert.doesNotMatch(journal(s),/capturée|Goéland|Trois détenus/);assert.doesNotMatch(brief(),/évacués/);assert.doesNotMatch(intro(),/trois personnes/);assert.match(brief(),/code PINK/);
 assert.equal(pendingCampaignBeat(progress(14),s),null);
});
test('Capture in progress: distinguish journal from completed rescue, keep N14 pending',()=>{
 const s=storage();use(s);s.setItem(prisonKey('ghju'),JSON.stringify({version:1,started:true,completed:false,returnCharacter:'ghju'}));
 assert.equal(prisonStoryStatus(s),'started');assert.match(journal(s),/capturée/);assert.match(journal(s),/pas encore terminé/);assert.doesNotMatch(journal(s),/Trois détenus/);
 assert.doesNotMatch(brief(),/évacués/);assert.doesNotMatch(intro(),/trois personnes/);
 assert.equal(pendingCampaignBeat(progress(13),s).key,'prix-du-choix');
});
for(const hero of ['ghju','lylu'])test('Actual N13 capture → prison → N14 gate for '+hero,()=>{
 const s=storage();use(s);const other=hero==='ghju'?'lylu':'ghju';s.setItem(cycleKey(hero),JSON.stringify({version:1,level:13,beat:'chapter',phase:'deployed',suit:5,weapon:hero==='ghju'?7:0,sphere:true,brief:true}));
 const start=beginPrisonCapture(hero,{search:'?source=campaign',storage:s});assert.equal(start.replay,false);assert.equal(s.getItem('pink-wars-last-cleared'),'13');
 assert.equal(readPrisonRescue(hero,s).completed,false);assert.equal(readRefugeCycle(hero,s).phase,'deployed');assert.equal(prisonContinuationAllowed(hero,s),true);
 const beat=pendingCampaignBeat(progress(13),s);assert.equal(beat.key,'prix-du-choix');
 const u=new URL(campaignBeatURL(beat,other,'?quality=high&renderer=webgl',s),'https://pink-war.vercel.app/');
 assert.equal(u.pathname,'/interlude-prix-du-choix.html');assert.equal(u.searchParams.get('character'),'lylu');assert.equal(u.searchParams.get('returnCharacter'),hero);assert.equal(u.searchParams.get('capturedSuit'),'5');assert.equal(u.searchParams.get('quality'),'high');assert.equal(u.searchParams.get('renderer'),'webgl');
 const out=new URL(finishPrisonRescue(hero,{search:'?source=campaign&quality=high&renderer=webgl',storage:s}),'https://pink-war.vercel.app/');
 assert.equal(out.pathname,'/planque.html');assert.equal(out.searchParams.get('character'),hero);assert.equal(out.searchParams.get('from'),'13');assert.equal(readRefugeCycle(hero,s).phase,'returning');assert.equal(readRefugeCycle(other,s),null);
 assert.equal(pendingCampaignBeat(progress(13),s),null);assert.equal(prisonStoryStatus(s),'completed');assert.match(journal(s),/Trois détenus/);assert.match(journal(s),/restent enfermés/);assert.match(brief(),/trois détenus/);assert.match(briefingFor(14,other).text,/restent prisonniers/);assert.match(intro(),/trois personnes/);assert.match(intro(),/restent|toujours derrière/);assert.equal(s.getItem('pink-wars-last-cleared'),'13');assert.doesNotMatch(journal(s)+intro()+brief(),/Gabrielle|Carla|Transcendance/);
});
test('Replay never writes a true rescue, and no completion can appear from replay',()=>{
 const s=storage();use(s);const before=s.dump();assert.equal(beginPrisonCapture('ghju',{search:'?source=replay',storage:s}).replay,true);
 const u=new URL(prisonCampaignURL('ghju','?source=replay',{storage:s,replay:true}),'https://pink-war.vercel.app/');assert.equal(u.searchParams.get('replay'),'1');
 const out=new URL(finishPrisonRescue('ghju',{search:'?source=replay',storage:s}),'https://pink-war.vercel.app/');assert.equal(out.pathname,'/index.html');assert.deepEqual(s.dump(),before);assert.doesNotMatch(brief(),/évacués/);
});
test('Malformed or wrong version marker is ignored; completed campaign by sibling takes precedence',()=>{
 const s=storage();use(s);s.setItem(prisonKey('ghju'),'{');s.setItem(prisonKey('lylu'),JSON.stringify({version:99,completed:true}));assert.equal(prisonStoryStatus(s),'unknown');
 s.setItem(prisonKey('ghju'),JSON.stringify({version:1,started:true}));s.setItem(prisonKey('lylu'),JSON.stringify({version:1,completed:true}));assert.equal(prisonStoryStatus(s),'completed');assert.match(journal(s),/Trois détenus/);
});
test('N13 conclusion neutralises the BIO-LAB conditioning core, not PINK',()=>{
 for(const t of Object.values(end13.text)){assert.match(t,/noyau de conditionnement du BIO-LAB est neutralisé/);assert.doesNotMatch(t,/PINK est neutralisé/);}
 assert.match(end13.next,/Le Prix du choix/);
});
