import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M01_MIDGROUND} from '../dist/m01-environment-pass.js';
import {attachVesperMidground,vesperMidgroundForm} from '../dist/m01-skyline-buildings.js';
test('the 14 Vesper buildings use different roof profiles without changing their footprints',()=>{
 const forms=M01_MIDGROUND.map(vesperMidgroundForm);
 assert.equal(forms.length,14);
 assert.ok(new Set(forms.map(x=>JSON.stringify(x.profile))).size>10);
 for(const [i,p] of forms.entries()){
  const b=M01_MIDGROUND[i];assert.ok(p.profile.every(([u,h])=>Math.abs(u)<=b.w/2&&h>=0));
 }
});
test('windows are physical recesses and the shell stays a per-material batch',()=>{
 const mats={shell:{},dark:{},metal:{}},seen=[];
 attachVesperMidground(T,M01_MIDGROUND[2],2,{...mats,mesh:(g,m)=>seen.push([g,m]),box:()=>{},low:true});
 assert.equal(seen.length,3);assert.ok(seen.some(([,m])=>m===mats.dark));
 assert.ok(seen.every(([g])=>g.attributes.normal.array.every(Number.isFinite)));
 const faces=seen.reduce((n,[v])=>n+v.attributes.position.count/3,0);
 assert.ok(faces<1000&&faces>170,faces);
});
