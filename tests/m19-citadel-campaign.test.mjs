import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {saveM19Checkpoint} from '../dist/m19-checkpoint-index.js';
import {chapterURL,recordHideoutArrival,nextHideoutChapter} from '../dist/hideout-state.js';

const storage=()=>{
 const items=new Map();
 return {getItem:k=>items.get(k),setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};
};
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('campaign and refuge keep the public chapter 19 route, now served by the citadel',()=>{
 assert.match(chapterURL(19,{characterId:'lylu',resume:true,renderer:'webgl'}),/^\.\/niveau19\.html\?character=lylu.*resume=1.*renderer=webgl/);
 assert.match(read('niveau19.html'),/niveau19\.js\?v=citadelle-campagne/);
 assert.match(read('niveau19.js'),/import .*createApproach.*m19bis-approach/);
 assert.match(read('niveau19bis.html'),/niveau19\.html'\+location\.search\+location\.hash/);
 assert.match(chapterURL(20,{characterId:'ghju'}),/^\.\/niveau20\.html\?character=ghju/);
});

test('each hero has an independent citadel checkpoint and stale coordinates stay out of the new route',()=>{
 const db=storage();
 db.setItem('pink-wars-m19-checkpoint-v1-lylu',JSON.stringify({version:1,stage:3,done:['old1','old2','old3']}));
 db.setItem('pink-wars-m19bis-recon-v1',JSON.stringify({recon:true,rail:true}));
 assert.equal(readCampaignCheckpoint(19,'lylu',db),null);
 assert.deepEqual(readCampaignProgress(db)[19],{state:'unplayed',heroes:[]});
 assert.ok(saveM19Checkpoint('lylu',{recon:true,front:true,forge:true},db));
 assert.deepEqual(readCampaignCheckpoint(19,'lylu',db),{version:1,stage:2,done:['recon','front']});
 assert.equal(readCampaignCheckpoint(19,'ghju',db),null);
 assert.deepEqual(readCampaignProgress(db)[19],{state:'checkpoint',heroes:['lylu']});
 const profile=recordHideoutArrival({level:19,characterId:'lylu',completed:true,storage:db});
 assert.equal(nextHideoutChapter(profile),20);
 assert.equal(readCampaignProgress(db)[19].state,'completed');
 assert.ok(saveM19Checkpoint('lylu',{},db));
 assert.equal(readCampaignCheckpoint(19,'lylu',db),null);
 assert.ok(db.getItem('pink-wars-m19bis-recon-v1'));
});
