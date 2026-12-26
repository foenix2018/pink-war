import test from 'node:test';
import assert from 'node:assert/strict';
import {noxStatus,noxWithPlan,noxRepairedInStorage,NOX_TARGET,NOX_STAGES,planNoxDeposit} from '../dist/nox-repair.js';
import {readHideoutProfile} from '../dist/hideout-state.js';
const profile=(level,nano)=>({version:1,completed:Array.from({length:level},(_,i)=>i+1),nox:{found:true,reserve:nano,shown:0}});
const store=(entries)=>{const s=new Map(entries);return {getItem:k=>s.get(k)??null,setItem:(k,v)=>s.set(k,v)}};
test('new V3: plan after N8 unlocks all stages, without granting nano',()=>{
 const p=profile(8,4999);const st=store([['pink-war-sables-nox-plan','1'],['pink-wars-hideout-v1-ghju',JSON.stringify(p)]]);
 const migrated=readHideoutProfile('ghju',st);assert.equal(migrated.nox.planAcquired,true);assert.equal(migrated.nox.reserve,4999);
 assert.equal(noxStatus(migrated).unlocked,NOX_STAGES);assert.equal(noxStatus(migrated).repaired,false);assert.equal(noxStatus(migrated).need,1);
 migrated.nox.reserve=NOX_TARGET;assert.equal(noxStatus(migrated).repaired,true);
 assert.equal(planNoxDeposit(migrated,500,500),0);
});
test('new save without plan cannot complete at N8; N6 pieces still required',()=>{
 assert.equal(noxStatus(profile(8,5000)).repaired,false);
 const p=noxWithPlan(profile(5,5000),'ghju',store([['pink-war-sables-nox-plan','1']]));
 assert.equal(noxStatus(p).repaired,false);assert.equal(noxStatus(p).found,false);
});
test('legacy completed I1 need not replay; old repaired N18 remains repaired and reserve unchanged',()=>{
 const p=profile(8,5000),legacy=store([['pink-war-sables-radio-ghju',JSON.stringify({step:7,exitReached:true,completed:true,noxPlan:false})],['pink-wars-hideout-v1-ghju',JSON.stringify(p)]]);
 assert.equal(noxStatus(readHideoutProfile('ghju',legacy)).repaired,true);assert.equal(noxRepairedInStorage(legacy),true);
 const old=store([['pink-wars-hideout-v1-ghju',JSON.stringify(profile(18,5000))]]);
 assert.equal(noxStatus(readHideoutProfile('ghju',old)).repaired,true);assert.equal(noxRepairedInStorage(old),true);
 const incomplete=store([['pink-war-sables-radio-ghju',JSON.stringify({step:6,completed:false})]]);
 assert.equal(noxStatus(noxWithPlan(p,'ghju',incomplete)).repaired,false);
});