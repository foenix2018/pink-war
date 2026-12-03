import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {VEILLE_SKY,veilleRidges,renderVeilleRoof,veilleApronJoints} from '../dist/m20-final-landscape.js';
import * as L from '../dist/m20-layout.js';

test('four ridge planes are out of play and have a sculpted, finite indexed relief',()=>{
 const g=veilleRidges(L.groundSample);
 assert.equal(g.count,4);
 assert.equal(g.pos.length,g.color.length);
 assert.equal(g.uv.length/2,g.pos.length/3);
 assert.ok(g.idx.every(k=>k>=0&&k<g.pos.length/3));
 assert.equal(g.idx.length%3,0);
 let high=-Infinity;
 for(let i=0;i<g.pos.length;i+=3){
  const [x,y,z]=g.pos.slice(i,i+3);
  assert.ok([x,y,z].every(Number.isFinite));
  assert.equal(L.inside(x,z),false);
  high=Math.max(high,y-L.groundSample(x,z));
 }
 assert.ok(high>85);
});
test('finale roof pieces stay up on structure, grouped, with all thresholds clear',()=>{
 for(const compact of [false,true]){
  const calls={box:[],beam:[],cyl:[]};
  const r=renderVeilleRoof(L,Object.fromEntries(Object.keys(calls).map(k=>[k,(...x)=>calls[k].push(x)])),compact);
  assert.equal(r.stacks,12);assert.equal(r.gutters,12);assert.equal(r.roofSupports,24);
  assert.equal(r.formwork,L.WALLS.length*(compact?2:3));
  assert.equal(r.pieces,Object.values(calls).flat(1).length);
  assert.ok(r.pieces<1200);
  assert.ok(calls.box.every(([,y,,w,h,d])=>y-h/2>16&&w>0&&h>0&&d>0));
  assert.ok(calls.beam.every(([a,b])=>Math.min(a[1],b[1])>16));
 }
 const art=readFileSync(new URL('../dist/m20-art.js',import.meta.url),'utf8');
 assert.match(art,/'veille-ouest':'veille-est'/);
 assert.match(art,/roofBatch=true;const veilleRoof=renderVeilleRoof/);
});
test('runoff joints are flush with the ground, not interaction markers',()=>{
 const js=veilleApronJoints(L);
 assert.equal(js.length,L.FLOORS.length*12);
 for(const {corners,outer} of js)for(const [x,y,z] of corners){
  assert.ok(L.inside(x,z));
  assert.ok(Math.abs((y-L.groundSample(x,z))-(outer?.049:.044))<1e-8);
 }
});
test('static pre-dawn photo sky is local and compatible with the original epilogue fade',()=>{
 const asset=new URL(VEILLE_SKY,new URL('../dist/m20-art.js',import.meta.url));
 assert.ok(statSync(asset).size<16000);
 assert.equal(readFileSync(asset).toString('ascii',8,12),'WEBP');
 const art=readFileSync(new URL('../dist/m20-art.js',import.meta.url),'utf8');
 assert.match(art,/skyTask[\s\S]+\.catch\(\(\)=>\{\}\)/);
 assert.match(art,/attachDawnWeather\(T,\{sky,scene,sun,textures,compact,alive:/);
});
