import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldRoster} from '../dist/m01bis-field-data.js';
import {fieldAttackSize} from '../dist/campaign-wave-rhythm.js';
import {makeFieldVisualBank} from '../dist/m01bis-defense-visual-bank.js';
test('avenue starts with same six combat robots and patrol, with no live model construction',()=>{
 const roster=fieldRoster(8),wave=roster.slice(0,fieldAttackSize(roster.length));
 assert.equal(wave.length,6);
 const specs=[{form:'stalker'},...wave],calls=[];
 const bank=makeFieldVisualBank((elite,ranged,form)=>{calls.push(form);return {elite,ranged,form};},()=>{});
 assert.equal(bank.prime(specs),7);bank.begin();
 for(const spec of specs)assert.equal(bank.take(spec).form,spec.form);
 assert.equal(bank.end(),0);assert.equal(calls.length,7);assert.equal(bank.stats().readyHits,7);
 assert.equal(bank.stats().peakLiveBuilt,0);
});
test('late arrivals can still render and the visual stock cap is not a cap on active enemies',()=>{
 const disposed=[];
 const bank=makeFieldVisualBank((elite,ranged,form)=>({form,elite}),o=>disposed.push(o),{capacity:1});
 assert.equal(bank.prime([{form:'probe'},{form:'probe'}]),1);
 bank.begin();
 assert.equal(bank.take({form:'brute',elite:true}).elite,true);assert.equal(bank.take({form:'scuttler'}).form,'scuttler');
 assert.equal(bank.end(),2);
 bank.dispose();
 assert.deepEqual(disposed.map(x=>x.form),['probe']);
});
