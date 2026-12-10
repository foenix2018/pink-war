import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {finishM04Campaign,m04NextChapterURL} from '../dist/m04-campaign.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {JANUS_CHECKPOINT,JANUS_STAGE_IDS,JANUS_DOOR_IDS,writeJanusCheckpoint} from '../dist/m04bis-checkpoint.js';
import {STAGES,DOORS} from '../dist/m04bis-layout.js';
import {m03NextChapterURL} from '../dist/m03-reconstruction-campaign.js';
import {chapterURL,nextHideoutChapter,readHideoutProfile} from '../dist/hideout-state.js';
const relative=(p)=>new URL('../'+p,import.meta.url);
const read=p=>readFileSync(relative(p),'utf8');

function fakeStore(values={}){
 const data=new Map(Object.entries(values));
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
const saved=hero=>({version:1,hero,stage:'cour',opened:['sas'],done:['poste','scanner'],reads:[],kit:null});
test('existing 4bis checkpoints appear in the official campaign, are isolated per hero and are not overwritten on lookup',()=>{
 assert.deepEqual(JANUS_STAGE_IDS,STAGES.map(s=>s.id));
 assert.deepEqual(JANUS_DOOR_IDS,DOORS.map(d=>d.id));
 assert.doesNotMatch(read('dist/m04bis-checkpoint.js'),/m04bis-layout|three\./);
 const storage=fakeStore({'pink-wars-last-cleared':'3'});
 for(const hero of ['ghju','lylu']){
  assert.ok(writeJanusCheckpoint(storage,hero,saved(hero)));
  const raw=storage.getItem(JANUS_CHECKPOINT+hero);
  assert.equal(readCampaignCheckpoint(4,hero,storage).stage,'cour');
  assert.equal(storage.getItem(JANUS_CHECKPOINT+hero),raw);
 }
 assert.deepEqual(readCampaignProgress(storage)[4],{state:'checkpoint',heroes:['ghju','lylu']});
});
test('completion unlocks the following mission, preserves later progress and clears only the finished run',()=>{
 const storage=fakeStore({'pink-wars-last-cleared':'11'});
 for(const hero of ['ghju','lylu'])assert.ok(writeJanusCheckpoint(storage,hero,saved(hero)));
 assert.ok(finishM04Campaign(storage,'ghju',null));
 assert.equal(storage.getItem('pink-wars-last-cleared'),'11');
 assert.equal(readCampaignCheckpoint(4,'ghju',storage),null);
 assert.equal(readCampaignCheckpoint(4,'lylu',storage).stage,'cour');
 assert.equal(nextHideoutChapter(readHideoutProfile('ghju',storage)),5);
 assert.equal(readCampaignProgress(storage)[4].state,'completed');
 assert.ok(finishM04Campaign(storage,'lylu',null));
 assert.equal(readCampaignCheckpoint(4,'lylu',storage),null);
 const fresh=fakeStore({'pink-wars-last-cleared':'3'});
 assert.ok(finishM04Campaign(fresh,'lylu',null));
 assert.equal(fresh.getItem('pink-wars-last-cleared'),'4');
});
test('chapter 3, map and refuge target the rebuilt chapter and old URL redirects',()=>{
 const base='https://pink-war.vercel.app/niveau3.html';
 const m03=new URL(m03NextChapterURL(base,{characterId:'lylu',renderer:'webgl',quality:'low'}));
 assert.equal(m03.pathname,'/niveau4.html');
 assert.deepEqual(Object.fromEntries(m03.searchParams),{source:'campaign',autostart:'1',character:'lylu',quality:'low',renderer:'webgl'});
 assert.match(chapterURL(4,{characterId:'lylu'}),/^\.\/niveau4\.html/);
 assert.match(chapterURL(5,{characterId:'lylu'}),/^\.\/ligne9\.html/);
 assert.match(read('dist/entry.js'),/mission===4\?'\.\/niveau4\.html'/);
 assert.match(read('dist/niveau4.html'),/import\('\.\/niveau4\.js\?v=janus-campagne-v1/);
 assert.match(read('dist/niveau4.js'),/import \{createM04BisArt\}/);
 assert.doesNotMatch(read('dist/niveau4.js'),/from '\.\/m04-art\.js/);
 assert.equal(existsSync(relative('dist/niveau4bis.html')),false);
 assert.equal(existsSync(relative('dist/niveau4bis.js')),false);
 assert.ok(JSON.parse(read('vercel.json')).redirects.some(r=>r.source==='/niveau4bis.html'&&r.destination==='/niveau4.html'&&!r.permanent));
 const next=new URL(m04NextChapterURL('https://pink-war.vercel.app/niveau4.html?character=lylu&renderer=webgl&quality=low&vr=1&debug=1','lylu'));
 assert.equal(next.pathname,'/ligne9.html');
 assert.deepEqual(Object.fromEntries(next.searchParams),{source:'campaign',autostart:'1',character:'lylu',renderer:'webgl',quality:'low',vr:'1'});
});
