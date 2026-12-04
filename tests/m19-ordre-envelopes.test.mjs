import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m19-layout.js';
import {attachOrdreRoofs,ordreRoofProfile,citadelWingProfile} from '../dist/m19-ordre-envelopes.js';
test('the citadel wing profiles differ above the base and stay outside the inner passage',()=>{
 const forms=[];
 for(let i=0;i<6;i++)for(const s of [-1,1]){
  const h=21,p=citadelWingProfile(i,h,s);
  const x=s*(14.5+i*10.4);
  assert.ok(p.every(([dx,y])=>Math.abs(x+dx)>=9.7&&y<=h&&y>=0));
  assert.equal(p.filter(v=>v[1]===h).length,2);
  forms.push(JSON.stringify(p));
 }
 assert.equal(new Set(forms).size,12);
});
test('all eight higher roof crests clear the original utilities and the lower level',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','concrete','warm'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=attachOrdreRoofs(T,root,ROOMS,mats,{compact:true});
 assert.equal(r.stats.sectors,8);assert.ok(r.stats.batches<=4);
 ROOMS.forEach((v,i)=>{
  const p=ordreRoofProfile(v,i);
  assert.ok(p.yz.every(([x,y])=>Math.abs(x-v.x)<v.w*.27-2.0&&y>=p.base));
 });
 r.dispose();assert.equal(root.children.length,0);
});
