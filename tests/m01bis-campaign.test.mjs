import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {fieldStages,fieldRoster} from '../dist/m01bis-field-data.js';
import {FIELD_SECTORS,canOccupy} from '../dist/m01bis-world.js';
import {createFieldEncounter} from '../dist/m01bis-defense-play.js';
import {migrateM01ToRebuilt,chapterOneNext} from '../dist/m01bis-integration.js';
test('the reconstructed route has all canon field groups with traversable restart points',()=>{
 assert.deepEqual(fieldStages,[8,10,12,15,18,19,20,25]);
 assert.deepEqual(fieldStages.map(n=>fieldRoster(n).length),[11,8,8,8,3,2,3,3]);
 for(const n of fieldStages){
  const [x,z]=FIELD_SECTORS[n].start;
  assert.ok(canOccupy(x,z,.29,...Array(10).fill(true)),n);
 }
});
test('field missions retain the first wave and do not clear until the finite reinforcement queue empties',()=>{
 let done=0;const api=createFieldEncounter(8,{T,hero:'lylu',scene:new T.Scene(),done:()=>done++});
 assert.ok(api.start());
 const p={x:22,z:-41.3,yaw:0};const aim=()=>({origin:{x:p.x,y:1.6,z:p.z},direction:{x:1,y:0,z:0}});
 function pass(){api.game.time+=2;api.update(p,.016,false,aim);}
 const required=()=>api.game.enemies.filter(e=>!e.optionalRound);
 const clearRequired=()=>{api.game.enemies=api.game.enemies.filter(e=>e.optionalRound);};
 // La première vague est en place dès l'ouverture de la zone : en patrouille hors de vue ou derrière un portail.
 assert.equal(required().length,6);
 const guard=api.game.enemies.find(e=>e.optionalRound),initialX=guard.x;
 api.update(p,.016,false,aim);
 assert.deepEqual(required().map(e=>e.form),fieldRoster(8).slice(0,6).map(e=>e.form));
 // The active combat can alert nearby allies; test the quiet round before such a relay.
 for(const e of required())e.iemUntil=Infinity;
 for(let f=0;f<35;f++)api.update(p,.016,false,aim);
 assert.equal(guard.awareness,'patrol');assert.ok(guard.x>initialX+.25);
 pass();assert.equal(required().length,6,'aucune apparition au milieu de la vague');
 clearRequired();pass();assert.equal(done,0);assert.equal(required().length,0,'respiration après combat');
 pass();assert.equal(required().length,5);assert.equal(done,0);
 clearRequired();pass();assert.equal(done,1);
 assert.ok(!api.game.enemies.includes(guard),'the optional patrol cannot block the objective');
});
test('migration copies only the most recent matching hero and keeps protected special routes',()=>{
 const old=Object.freeze({characterId:'ghju',stage:'power',savedAt:5,health:69,owned:[0,1]});
 const newer=Object.freeze({characterId:'ghju',stage:'x-copie',savedAt:6});
 assert.equal(migrateM01ToRebuilt(newer,old,'ghju').stage,21);
 assert.equal(migrateM01ToRebuilt(newer,old,'lylu'),null);
 const converted=migrateM01ToRebuilt(null,old,'ghju');
 assert.equal(converted.carried.health,69);assert.notEqual(converted.carried.owned,old.owned);
 assert.equal(chapterOneNext({hero:'lylu',official:true,search:new URLSearchParams('quality=high&renderer=webgl')}),'./creuset-des-cendres.html?character=lylu&source=campaign&autostart=1&renderer=webgl&quality=high');
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url)));
 const rules=config.redirects.filter(x=>x.source==='/vesper-level1-v7.html');
 assert.deepEqual(rules.map(r=>r.destination),['/niveau3.html','/niveau2.html','/niveau1bis.html?official=1']);
 assert.ok(!rules.at(-1).has&&!rules.at(-1).missing,'all historical chapter 1 links go to the rebuilt chapter');
 const entry=readFileSync(new URL('../dist/entry.js',import.meta.url),'utf8');
 assert.ok(entry.includes("vrLaunch.disabled=loading;"));
 assert.throws(()=>readFileSync(new URL('../dist/vesper-level1-v7.html',import.meta.url)),{code:'ENOENT'});
});
