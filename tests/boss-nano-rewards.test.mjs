import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {spawnCreusetCerbere} from '../dist/m01-creuset-cerbere.js';
import {BOSS_NANO_REWARDS,bossNanoForEnemy} from '../dist/boss-nano-rewards.js';
import {awardBossNano,configureNanoForge,dropNanoSalvage,freshNanoProfile,NANO_STORAGE_PREFIX,readNanoProfile,retryNanoSalvageSave,secureNanoSalvage} from '../dist/nano-forge.js';
import {createPrimeEncounter,PRIME_FEEDS,PRIME_RINGS,PRIME_CORE} from '../dist/m20-prime-rules.js';
const memory=()=>{const kv=new Map();return {failed:false,getItem:k=>kv.get(k)??null,setItem(k,v){if(this.failed)throw Error('quota');kv.set(k,v);}};};
function model(storage,level,characterId='ghju',mode='campaign'){
 const g=new ArenaGame([],()=>.5,null,characterId);
 g.mode=mode;g.missionLevel=level;
 configureNanoForge(g,{storage,allowCreator:false});
 return g;
}
test('all authored named actors have stable, substantial rewards and ordinary elites do not qualify',()=>{
 assert.equal(Object.keys(BOSS_NANO_REWARDS).length,16);
 for(const reward of Object.values(BOSS_NANO_REWARDS)){
  assert.ok(reward.value>=450);
  assert.equal(bossNanoForEnemy(reward.level,{bossRewardId:reward.id}),reward);
  assert.equal(bossNanoForEnemy(100,{bossRewardId:reward.id}),null);
 }
 assert.equal(bossNanoForEnemy(10,{elite:true,form:'bulwark'}),null);
 assert.equal(bossNanoForEnemy(1,{boss:'CERBÈRE-Ω',cerbere01:true}),null);
 assert.equal(bossNanoForEnemy(5,{boss:'CERBÈRE-Ω'}).id,'cerbere-ligne9');
 assert.equal(bossNanoForEnemy(17,{boss:'Gardien du Directoire'}).id,'gardien-directoire');
});
test('real game death grants Creuset reward once per hero; standalone and replay do not consume it',()=>{
 const storage=memory(),g=model(storage,1);
 let ordinary=0;g.missionNanoDrop=()=>ordinary++;
 dropNanoSalvage(g,{boss:'CERBÈRE-Ω',cerbere01:true,x:0,z:0});
 assert.equal(ordinary,1);
 const first=spawnCreusetCerbere(g,{gateBoxes:[{},{},{},{},{},{z:278},{z:328}],solids:[],canWalk:()=>true,height:()=>0});
 g.damageEnemy(first,1e6,{x:first.x,y:1,z:first.z});
 let p=readNanoProfile('ghju',storage);assert.equal(p.balance,450);assert.deepEqual(p.bossNanoReceipts,['cerbere-creuset']);
 assert.equal(awardBossNano(model(storage,1),'cerbere-creuset',{x:0,y:0,z:0}),null);
 assert.equal(ordinary,1);
 const other=model(storage,1,'lylu');
 const sold=awardBossNano(other,'cerbere-creuset',{x:0,y:0,z:0});
 assert.equal(sold.value,450);assert.equal(sold.bossReward.name,'CERBÈRE-Ω');
 assert.equal(readNanoProfile('lylu',storage).balance,450);
 assert.equal(awardBossNano(model(storage,1,'ghju','training'),'cerbere-creuset',{x:0,y:0,z:0}),null);
});
test('temporary disk errors retry this reward once; existing and bounded salvage receipts are untouched',()=>{
 const storage=memory(),key=NANO_STORAGE_PREFIX+'ghju';
 const ordinary=Array.from({length:1024},(_,i)=>'n1/run-'+i);
 storage.setItem(key,JSON.stringify({...freshNanoProfile(),balance:30,totalCollected:30,salvageReceipts:ordinary}));
 const g=model(storage,10);storage.failed=true;
 const event=awardBossNano(g,'bastion-rx',{x:0,y:0,z:0});
 assert.equal(event.saved,false);assert.equal(g.nano.profile.balance,1030);
 assert.equal(awardBossNano(g,'bastion-rx',{x:0,y:0,z:0}),null);
 storage.failed=false;retryNanoSalvageSave(g);
 const p=readNanoProfile('ghju',storage);
 assert.equal(p.balance,1030);assert.deepEqual(p.salvageReceipts,ordinary);assert.deepEqual(p.bossNanoReceipts,['bastion-rx']);
});
test('a stale game instance cannot wipe or recapture another instance’s boss credit',()=>{
 const storage=memory(),a=model(storage,10),b=model(storage,10);
 assert.equal(awardBossNano(a,'bastion-rx',{x:0,y:0,z:0}).value,1000);
 assert.equal(awardBossNano(b,'bastion-rx',{x:0,y:0,z:0}),null);
 secureNanoSalvage(b,12,{x:0,y:0,z:0},'n10/guard');
 assert.equal(readNanoProfile('ghju',storage).balance,1012);
 assert.deepEqual(readNanoProfile('ghju',storage).bossNanoReceipts,['bastion-rx']);
});
test('physical weakpoint Prime rewards only confirmed final destruction',()=>{
 const storage=memory(),g=model(storage,20);
 const a=createPrimeEncounter({game:g});
 a.reset();a.enter();
 const missile={bullet:{damage:1e6}};
 for(const p of [...PRIME_FEEDS,...PRIME_RINGS])assert.ok(a.impact({...p,prime:true},missile));
 assert.equal(readNanoProfile('ghju',storage).balance,0);
 assert.ok(a.impact({...PRIME_CORE,prime:true},missile));
 assert.equal(readNanoProfile('ghju',storage).balance,2000);
 assert.equal(a.impact({...PRIME_CORE,prime:true},missile),false);
});
