import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCollisions,INTERACTIONS} from '../dist/m06-layout.js';
import {m06GroundSurface,finishM06Floors} from '../dist/m06-floor-finish.js';

test('the park changes visual ground material without changing the walking or interaction footprint',()=>{
 const seen=[],media=new Proxy({}, {get:(_,key)=>key});
 finishM06Floors({M:media,floorRect:(...a)=>seen.push(a),piece(){},low:true});
 assert.equal(seen.filter(([m])=>m==='scrapBallast').length,1);
 assert.equal(seen.filter(([m])=>m==='scrapLane').length,1);
 assert.equal(m06GroundSurface({x:-74,z:77}), 'gravel');
 assert.equal(m06GroundSurface({x:-42,z:84}), 'concrete');
 assert.equal(INTERACTIONS.find(i=>i.id==='cle').x,-56);
 const obstacles=buildCollisions();
 for(const xy of [[-30,84],[-47.6,84],[-48.5,79.7],[-50.8,73],[-51.6,67],[-51.5,58],[-55.5,58.4]])
  assert.ok(!obstacles.some(o=>o.height>0&&o.y<.5&&Math.abs(o.x-xy[0])<o.hx+.29&&Math.abs(o.z-xy[1])<o.hz+.29));
});

test('each pile is covered by a relief mesh that begins inside its original prop envelope',()=>{
 const s=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');
 const start=s.indexOf('  function scrapMound('),end=s.indexOf('  function finishScrapModels()',start);
 const src=s.slice(start,end),draw=[],items=[];
 Function('stats','low','seeded','TAU','rng','M','T','scrapBatches','scrapTerrain','matrix','weldingArm','quadrupedLeg','farmDrone',src+'; return scrapMound(-44,88,3);')({},true,n=>()=>.5,Math.PI*2,()=>.5,
  new Proxy({},{get:(_,k)=>k}),T,
  [[],{add(...a){items.push(a);}}],{add(g){draw.push(g);}},(...a)=>a,()=>{},()=>{},()=>{});
 assert.equal(draw.length,1);assert.ok(items.length>12);
 const g=draw[0],p=g.getAttribute('position'),n=g.getAttribute('normal');
 assert.equal(p.count,49);assert.equal(g.index.count,240);assert.equal(n.count,p.count);
 for(let i=0;i<p.count;i++){
  assert.ok(Math.hypot(p.getX(i)+44,p.getZ(i)-88)<3);
  assert.ok(p.getY(i)>=0&&p.getY(i)<=1.5);
  assert.ok(n.getY(i)>.1);
 }
});
