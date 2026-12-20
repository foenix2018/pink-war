import test from 'node:test';
import assert from 'node:assert/strict';
import {createArrivalModelBudget} from '../dist/m17-arrival-model-budget.js';
const army=()=>['stalker','probe','brute','scuttler'].map(form=>({form,hp:100,arrivalPending:true,arrivalVisible:false}));
test('a same-frame visual arrival takes 4 prepared actors without constructing any live',()=>{
 const actors=army();let clock=0;
 const budget=createArrivalModelBudget(u=>{clock+=7;return {form:u.form};},()=>{}, {clock:()=>clock});
 for(let i=0;i<4;i++){budget.begin();budget.prepare(actors);budget.prepare(actors);budget.end();}
 assert.equal(budget.stats().ready,4);assert.equal(budget.stats().peakPrebuildMs,7);
 budget.begin();
 for(const actor of actors){actor.arrivalVisible=true;assert.equal(budget.take(actor).form,actor.form);}
 budget.end();
 assert.equal(budget.stats().earlyHits,4);
 assert.equal(budget.stats().peakLiveBuilt,0);
 assert.equal(budget.stats().ready,0);
});
test('a surprise entrant still draws immediately and removed reserved rigs are released',()=>{
 const [a,b,c]=army(),disposed=[];
 const budget=createArrivalModelBudget(u=>u.form,m=>disposed.push(m),{limit:1});
 budget.begin();budget.prepare([a,b]);budget.end();
 budget.begin();budget.prepare([a,b]);budget.end();assert.equal(budget.stats().ready,1);
 budget.begin();assert.equal(budget.take(c),c.form);budget.prepare([b,c]);budget.end();
 assert.deepEqual(disposed,[a.form]);assert.equal(budget.stats().peakLiveBuilt,1);assert.equal(budget.stats().ready,0);
 budget.begin();budget.prepare([b]);budget.end();budget.reset();assert.deepEqual(disposed,[a.form,b.form]);
});
