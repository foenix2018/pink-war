import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
test('the ten gantry changes preserve the authored deck and stabilizer envelope',()=>{
 const source=art.slice(art.indexOf(' function gantryTread('),art.indexOf(' function puddle('));
 assert.deepEqual([...source.matchAll(/\/\/ G62 (\d+) ·/g)].map(m=>Number(m[1])).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
 const parts=[],lights=[];
 const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
 const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
 const mats=new Proxy({},{get:(_,p)=>p});
 Function('M','b','pipe','firewallSteel','thresholdSteel','lights',source.slice(source.indexOf(' function gantryStabilizerShell('))+'gantryStabilizerShell(0,6,-92.4,2.8,2.8,3.75);')(mats,b,pipe,'steel','threshold',lights);
 assert.ok(parts.length>80);
 assert.equal(lights.length,1);
 for(const p of parts){
  assert.ok(Math.abs(p.x)+p.w/2<=1.400001);
  assert.ok(Math.abs(p.z+92.4)+p.d/2<=1.400001);
  assert.ok(p.y-p.h/2>=6-1e-6&&p.y+p.h/2<=9.750001);
 }
 assert.match(art,/if\(f\.id==='portique'\)gantryTread\(f\)/);
 assert.match(art,/case 'gantry stabilizer':columnMachines\(x,y,z,w,d,h,false,false,true\)/);
});
