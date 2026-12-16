import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
test('the ten exterior ring-wall finishes stay into the authored two solid walls',()=>{
 const source=art.slice(art.indexOf(' function ringSidewall('),art.indexOf(' function wall(o){'));
 assert.deepEqual([...source.matchAll(/\/\/ PAROIS (\d+) ·/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9,10]);
 for(const x of [-60,60]){
  const parts=[],lights=[];
  const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
  const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
  const mats=new Proxy({},{get:(_,p)=>p});
  Function('M','b','pipe','ringWallConcrete','ringWallRepair','thresholdSteel','lights','wall',source+'ringSidewall(wall);')(mats,b,pipe,'masonry','ringFloor','thresholdSteel',lights,{x,z:-69,hx:.2,hz:27,y:0,height:10});
  assert.ok(parts.length>150);
  assert.equal(lights.length,7);
  for(const p of parts){
   assert.ok(Math.abs(p.x-x)+p.w/2<=.200001,'wall thickness');
   assert.ok(Math.abs(p.z+69)+p.d/2<=27.000001,'wall span');
   assert.ok(p.y-p.h/2>=-1e-6&&p.y+p.h/2<=10.000001,'wall height');
  }
 }
 assert.match(art,/Math\.abs\(o\.x\)===60&&o\.z===-69&&o\.hz===27\)\{ringSidewall\(o\);return;/);
});
