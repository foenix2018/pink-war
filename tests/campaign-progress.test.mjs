import test from 'node:test';
import assert from 'node:assert/strict';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {readM01ExtensionCheckpoint,M01_EXTENSION_CHECKPOINT_PREFIX} from '../dist/checkpoint-index.js';
import {HIDEOUT_KEY,recordHideoutArrival} from '../dist/hideout-state.js';
import {STAGE as M01_EXTENSION_STAGES} from '../dist/m01-extension-layout.js';

function memory(){
 const values=new Map();
 return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
}
const write=(storage,key,value)=>storage.setItem(key,JSON.stringify(value));

test('campaign progress combines both heroes, with completion over a saved checkpoint',()=>{
 const storage=memory();
 recordHideoutArrival({level:6,characterId:'ghju',completed:true,storage});
 recordHideoutArrival({level:13,characterId:'lylu',completed:true,storage});
 write(storage,'pink-wars-m13-checkpoint-v3-ghju',{version:1,stage:1,done:['access']});
 write(storage,'pink-wars-m02x-checkpoint-v1-lylu',{version:2,stage:'x-radio',characterId:'lylu'});
 write(storage,'pink-wars-m20-checkpoint-v1-ghju',{version:1,stage:0,done:[],reads:['journal']});
 const progress=readCampaignProgress(storage);
 assert.equal(Object.keys(progress).length,20);
 assert.equal(progress[6].state,'completed');
 assert.equal(progress[13].state,'completed');
 assert.deepEqual(progress[2],{state:'checkpoint',heroes:['lylu']});
 assert.deepEqual(progress[20],{state:'checkpoint',heroes:['ghju']});
 assert.equal(progress[1].state,'unplayed');
 assert.equal(progress[8].state,'unplayed');
});

test('legacy history is read when a profile is unavailable, and prepared levels remain unplayed',()=>{
 const storage=memory();
 storage.setItem('pink-wars-last-cleared','2');
 assert.equal(readCampaignProgress(storage)[2].state,'completed');
 assert.equal(readCampaignProgress(storage)[3].state,'unplayed');
 write(storage,HIDEOUT_KEY+'ghju',{version:1,completed:[6],lastChapter:4,pendingLevel:7});
 assert.equal(readCampaignProgress(storage)[2].state,'unplayed');
 assert.equal(readCampaignProgress(storage)[4].state,'unplayed');
 assert.equal(readCampaignProgress(storage)[6].state,'completed');
 assert.equal(readCampaignProgress(storage)[7].state,'unplayed');
});

test('the M01 core and every extension stage are recognized by the menu-safe readers',()=>{
 const storage=memory();
 write(storage,'pink-wars-m01-checkpoint-v1-ghju',{version:3,characterId:'ghju',stage:'exit',kills:4});
 assert.equal(readCampaignCheckpoint(1,'ghju',storage).stage,'exit');
 for(const stage of Object.keys(M01_EXTENSION_STAGES)){
  write(storage,M01_EXTENSION_CHECKPOINT_PREFIX+'lylu',{version:1,characterId:'lylu',stage});
  assert.equal(readM01ExtensionCheckpoint('lylu',storage).stage,stage);
 }
 assert.deepEqual(readCampaignProgress(storage)[1].heroes,['ghju','lylu']);
});

test('invalid, obsolete and preview saves never show up as campaign checkpoints',()=>{
 const storage=memory();
 storage.setItem('pink-wars-m01x-checkpoint-v1-ghju','{');
 write(storage,'pink-wars-m02x-checkpoint-v1-lylu',{version:2,stage:'invalid',characterId:'lylu'});
 write(storage,'pink-wars-m09-checkpoint-v1-ghju',{version:1,stage:2,done:['access']});
 write(storage,'pink-wars-m11-checkpoint-v1-ghju',{version:1,stage:0,done:[]});
 write(storage,'pink-wars-m13-checkpoint-v1-ghju',{version:1,stage:1,done:['access']});
 write(storage,'pink-wars-preview-m15-checkpoint-v1-ghju',{version:1,stage:1,done:['access']});
 assert.ok(Object.values(readCampaignProgress(storage)).every(row=>row.state==='unplayed'));
 assert.ok(Object.values(readCampaignProgress({getItem(){throw Error('disabled');}})).every(row=>row.state==='unplayed'));
});
