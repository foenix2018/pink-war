import test from 'node:test';
import assert from 'node:assert/strict';
import {worldSignFamily,signStyle,paintPhysicalSign} from '../dist/world-info-panel.js';
const cases=[['DANGER HAUTE TENSION','ORDRE','hazard'],['ACCÈS INTERDIT','AEGIS','restricted'],['SORTIE','HELIX','escape'],['INFIRMERIE','AEGIS','medical'],['QUAI 02','VESPER','transit'],['AEGIS','REFUGE','aegis'],['ORDRE','VESPER','occupation'],['POMPE','VESPER','industrial'],['JARDINS','VESPER','botanical'],['MARCHÉ','VESPER','resistance'],['BÂTIMENT 03','VESPER','civic']];
test('Semantic sign colors prioritize function, preserve faction and paint every family',()=>{
 for(const [title,sector,family] of cases){
  assert.equal(worldSignFamily(title,sector),family);
  const calls=[];const ctx=new Proxy({}, {get(t,k){return t[k]??((...args)=>{calls.push([k,...args]);});},set(t,k,v){t[k]=v;return true;}});
  paintPhysicalSign(ctx,512,128,{title,sector,wear:.5});
  assert.ok(calls.some(c=>c[0]==='fillText'&&c[1]===title));
 }
 assert.equal(signStyle('AEGIS','',{wear:2}).wear,1);
 assert.ok(signStyle('AEGIS','').wear<signStyle('MARCHÉ','').wear);
});
test('No invented arrow, explicit orientation is retained',()=>{
 const calls=[];const ctx=new Proxy({}, {get(t,k){return t[k]??((...args)=>calls.push([k,...args]));},set(t,k,v){t[k]=v;return true;}});
 paintPhysicalSign(ctx,512,128,{title:'SORTIE'});assert.ok(!calls.some(c=>c[0]==='fillText'&&c[1]==='→'));
 paintPhysicalSign(ctx,512,128,{title:'SORTIE',arrow:'←'});assert.ok(calls.some(c=>c[0]==='fillText'&&c[1]==='←'));
});
