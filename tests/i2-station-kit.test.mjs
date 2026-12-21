import test from 'node:test';
import assert from 'node:assert/strict';
import {i2StationSpec,i2StationState} from '../dist/i2-station-kit.js';
test('each sector has three real destinations and unchanged optional interactions',()=>{
 const seen=new Set();
 for(let s=0;s<5;s++){
  for(const [i,k] of [...'ABX'].entries()){
   const p=i2StationSpec(s,k);assert.equal(p.tag,'0'+(i+1));assert.ok(!seen.has(p.title));seen.add(p.title);
  }
  assert.equal(i2StationSpec(s,'P').style,'preuve');
  assert.equal(i2StationSpec(s,'L').style,'courant');
 }
 assert.equal(i2StationSpec(0,'S'),undefined);
});
test('used stations stay completed, active stations always read in blackout, dormant displays dim',()=>{
 for(const off of [false,true]){
  assert.equal(i2StationState({k:'A',used:true},'A',off),'done');
  assert.equal(i2StationState({k:'A',used:false},'A',off),'active');
  assert.equal(i2StationState({k:'L',used:true},'A',off),'done');
  assert.equal(i2StationState({k:'P'},'A',off),'optional');
  assert.equal(i2StationState({k:'B'},'A',off),off?'sleep':'idle');
 }
});
