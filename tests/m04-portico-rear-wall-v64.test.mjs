import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCollisions,createTraversal} from '../dist/m04bis-layout.js';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
const fabric=readFileSync(new URL('../dist/m04-station-fabric.js',import.meta.url),'utf8');
test('the ten rear-wall interventions are inside the wall or on its face without reducing the upper route',()=>{
 const source=art.slice(art.indexOf(' function porticoRearWall('),art.indexOf(' function wall(o){'));
 assert.deepEqual([...source.matchAll(/\/\/ R64 (\d+) ·/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9,10]);
 const parts=[],lights=[],flanks=[];
 const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
 const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
 const mats=new Proxy({},{get:(_,p)=>p});
 const original=buildCollisions().find(o=>o.kind==='rear-wall');
 Function('M','b','pipe','firewallSteel','firewallConcrete','firewallPatch','thresholdSteel','lights','wall','original',source+'porticoRearWall(original);')(mats,b,pipe,'steel','concrete','patch','threshold',lights,o=>flanks.push(o),original);
 assert.ok(parts.length>230);
 assert.equal(lights.length,8);
 assert.deepEqual(flanks.map(p=>[p.x-p.hx,p.x+p.hx]),[[-60,-29],[32,60]]);
 for(const p of parts){
  assert.ok(p.x-p.w/2>=-29.000001&&p.x+p.w/2<=32.000001);
  assert.ok(Math.abs(p.z-original.z)+p.d/2<=original.hz+1e-6);
  assert.ok(p.y-p.h/2>=-1e-6&&p.y+p.h/2<=13.400001);
 }
 assert.equal(createTraversal().height(20,-92.8),6);
 assert.equal(createTraversal().height(26,-92.8),3);
 assert.match(fabric,/plate\('portique',8,7\.3,8\.38,-95\.43,1\.78,\.59\)/);
});
