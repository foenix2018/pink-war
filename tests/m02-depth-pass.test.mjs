import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {ROOMS,MARKET_SKYLIGHT,extensionObstacles} from '../dist/m02-extension-layout.js';
import {m02DepthPlan,m02SkylineTier} from '../dist/m02-depth-pass.js';
import {beyondDistrict} from '../dist/m02-physical-layout.js';

const plan=m02DepthPlan(ROOMS,extensionObstacles(),MARKET_SKYLIGHT);
test('Bas-Niveaux service ducts fit indoors without cutting across the market skylight',()=>{
 assert.equal(plan.ducts.length,16);
 for(const d of plan.ducts){
  const r=ROOMS.find(r=>r.id===d.id);
  assert.ok(d.z1>r.z1&&d.z2<r.z2&&d.y<r.ceiling&&d.y>=2.76);
  assert.ok(d.x-d.w/2>r.x1&&d.x+d.w/2<r.x2);
 }
 for(const d of plan.ducts.filter(d=>d.id==='marche'))assert.ok(d.x+d.w/2<MARKET_SKYLIGHT.x1||d.x-d.w/2>MARKET_SKYLIGHT.x2);
});
test('wall bands have true solid supports and do not occupy door openings',()=>{
 assert.equal(plan.wallBands.length,44);
 for(const p of plan.wallBands){
  assert.ok(p.b-p.a>=1.38);
  const a=p.wide?'x':'z',n=p.wide?'z':'x',ha=p.wide?'hx':'hz',hn=p.wide?'hz':'hx';
  const o=extensionObstacles().find(o=>o.kind==='wall'&&(o.y||0)===0&&Math.abs(o[n]+p.side*o[hn]-p.normal)<.00001&&o[a]-o[ha]<p.a&&o[a]+o[ha]>p.b);
  assert.ok(o,p.room);
 }
});
test('service skyline stays at the tested perimeter and both CC0 images are local and budgeted',()=>{
 for(const [x,z,w,h,i] of [[77,29,14,60,0],[-71,41,12,72,2]]){
  assert.ok(beyondDistrict(x,z,w/2+12));
  const d=m02SkylineTier(x,z,w,h,i);
  assert.ok(d.plinth.w<=w+2&&d.trunk.h<h&&d.crown.y>d.trunk.y);
 }
 for(const path of ['bas-niveaux-kloppenheim.webp','bas-niveaux-brique-humide.webp']){
  const url=new URL('../dist/assets/cc0-m02-env/'+path,import.meta.url);
  assert.ok(existsSync(url));assert.ok(statSync(url).size<85*1024);
 }
});
