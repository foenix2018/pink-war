import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
test('the ten firewall refinements follow the two solid spans and do not enter the aperture',()=>{
 const source=art.slice(art.indexOf(' function firewallFace('),art.indexOf(' const ringWallConcrete='));
 assert.deepEqual([...source.matchAll(/\/\/ FIREWALL (\d+) ·/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9,10]);
 for(const x of [-31,31]){
  const parts=[],lights=[];
  const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
  const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
  const mats=new Proxy({},{get:(_,p)=>p});
  Function('M','b','pipe','firewallConcrete','firewallPatch','firewallSteel','thresholdSteel','lights','wall',source+'firewallFace(wall);')(mats,b,pipe,'concrete','patch','steel','threshold',lights,{x,z:-42,hx:29,hz:.2,y:0,height:10});
  assert.ok(parts.length>230);
  assert.equal(lights.length,7);
  for(const p of parts){
   assert.ok(Math.abs(p.x)-p.w/2>=1.999999);
   assert.ok(Math.abs(p.x)+p.w/2<=60.000001);
   assert.ok(Math.abs(p.z+42)+p.d/2<=.200001);
   assert.ok(p.y-p.h/2>=-1e-6&&p.y+p.h/2<=10.000001);
  }
 }
 assert.match(art,/o\.z===-42&&Math\.abs\(o\.x\)===31&&o\.hx===29\)\{firewallFace\(o\);return;/);
});
