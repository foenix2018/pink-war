import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
test('the ten east cages details stay inside the authored collider and the step clears the controller',()=>{
 const source=art.slice(art.indexOf(' function eastStabilizerShell('),art.indexOf(' // West enclosure'));
 assert.deepEqual([...source.matchAll(/\/\/ (\d+)\./g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9,10]);
 const parts=[];
 const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
 const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
 const mats=new Proxy({},{get:(_,p)=>p});
 Function('M','b','pipe','ringFloor','crownTread',source+'eastStabilizerShell(30,0,-60,3.2,3.2,4.2);')(mats,b,pipe,'ringFloor','crownTread');
 assert.ok(parts.length>80);
 for(const {x,y,z,w,h,d} of parts){
  assert.ok(Math.abs(x-30)+w/2<=1.600001);
  assert.ok(Math.abs(z+60)+d/2<=1.600001);
  assert.ok(y-h/2>=-1e-6&&y+h/2<=4.200001);
 }
 assert.ok(parts.find(p=>p.m==='crownTread').x+.675<30.49);
});
test('east gets the revised casing once and preserves the shared energy core',()=>{
 assert.match(art,/kind==='stabilizer'&&x===30&&z===-60\)\{columnMachines\(x,y,z,w,d,h,false,true\)/);
 assert.match(art,/pipe\(M\.violet,[\s\S]*?if\(east\)\{eastStabilizerShell/);
});
