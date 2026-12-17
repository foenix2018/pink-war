import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ANNULAR_HEAD,DOORS,buildCollisions} from '../dist/m04bis-layout.js';
import {traceShotCollider} from '../dist/world-collision.js';
const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
test('the ten head fittings occupy the documented structure and never extend below the original gate',()=>{
 const source=art.slice(art.indexOf(' function annularGateHead('),art.indexOf(' function makeDoor(d){'));
 assert.deepEqual([...source.matchAll(/\/\/ H63 (\d+) ·/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8,9,10]);
 const parts=[],lights=[];
 const b=(m,x,y,z,w,h,d)=>parts.push({m,x,y,z,w,h,d});
 const pipe=(m,a,c,r)=>{for(const pt of [a,c])b(m,...pt,r*2,r*2,r*2);};
 const mats=new Proxy({},{get:(_,p)=>p});
 Function('M','b','pipe','firewallSteel','firewallConcrete','firewallPatch','thresholdSteel','ANNULAR_HEAD','lights',source+'annularGateHead();')(mats,b,pipe,'steel','concrete','patch','threshold',ANNULAR_HEAD,lights);
 assert.ok(parts.length>70);
 assert.equal(lights.length,2);
 for(const p of parts){
  assert.ok(Math.abs(p.x)+p.w/2<2.23);
  assert.ok(p.y-p.h/2>=ANNULAR_HEAD.sill-1e-6&&p.y+p.h/2<=10.001);
 }
});
test('both cheeks and the cap collide above the door while leaving the swing pocket and 4 m passage unchanged',()=>{
 const H=ANNULAR_HEAD,door=DOORS.find(d=>d.id==='anneau');
 const solids=buildCollisions(),heads=solids.filter(o=>/^annular-head-/.test(o.kind));
 assert.equal(heads.length,3);
 assert.equal(door.width,4);
 assert.ok(door.open&&H.sill>door.height);
 assert.ok(H.skinCentre-H.skinHalf>.16);
 assert.ok(H.cap>door.height*2.02+.36);
 const hit=(x,y)=>heads.find(o=>traceShotCollider({x,y,z:-40},{x,y,z:-44},o));
 for(const x of [-1.96,0,1.96]){
  for(const y of [.5,1.65,3.35])assert.equal(hit(x,y),undefined);
  assert.ok(hit(x,5.25));assert.ok(hit(x,8.48));
 }
});
