import {test} from 'node:test';
import assert from 'node:assert/strict';
import {signalState} from '../dist/m01-last-signal.js';
import {HOLDS,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {logFor} from '../dist/m01-extension-story.js';

test('the terminal follows the actual 75-second hold and only the real restore confirms the fragment',()=>{
 assert.deepEqual(signalState(),{phase:'standby',percent:0});
 assert.deepEqual(signalState({hold:{name:'groupe',remaining:1,total:30}}),{phase:'standby',percent:0});
 const copy=remaining=>({hold:{name:'copie',remaining,total:HOLDS.copie}});
 assert.equal(signalState(copy(75)).percent,0); assert.equal(signalState(copy(36)).percent,52);
 assert.equal(signalState(copy(0)).percent,99);
 assert.deepEqual(signalState({...copy(30),restored:true}),{phase:'restored',percent:100});
 assert.equal(INTERACTIONS.find(i=>i.id==='copie').x,-18.4);
});
test('the reveal fits the original date and keeps the remaining recording encrypted',()=>{
 assert.match(logFor('registre').stamp,/17\/11\/2189, 05 H 58/);
 assert.match(logFor('registre').lines.at(-1),/Suite chiffrée/);
});

test('starting the actual archive interaction does not yet unlock the fragment',async()=>{
 const {CampaignLevel1}=await import('../dist/campaign-level1.js');
 const {createLevel1Obstacles}=await import('../dist/level1-layout.js');
 const {installM01Extension}=await import('../dist/m01-extension.js');
 const g=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');g.enableArmorShield();
 const ext=installM01Extension(g,{});
 assert.ok(ext.restoreCheckpoint({version:1,characterId:'ghju',stage:'x-copie',opened:['accueil'],done:['bivouac'],reads:['bivouac']}));
 Object.assign(g.player,{x:-18.4,z:-83.4,elevation:0,grounded:true});g.invulnerable=1e9;
 assert.ok(g.interact());assert.ok(ext.done.includes('copie'));assert.equal(ext.copyRestored,false);
 g.time+=35;g.step(1/60,{});
 assert.equal(signalState({hold:ext.hold,restored:ext.copyRestored}).phase,'copy');
 g.time+=45;g.step(1/60,{});
 assert.equal(ext.hold,null);assert.equal(ext.copyRestored,true);
 assert.equal(ext.takeJournal().id,'registre');
});
