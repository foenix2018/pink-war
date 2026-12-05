import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS} from '../dist/m02-extension-layout.js';
import {m02TransitShaftPlan,emitM02TransitShafts} from '../dist/m02-transit-side-shafts.js';
const lobby=ROOMS.find(r=>r.id==='tour');
test('the asymmetric shafts start on the exterior over the lobby roof and clear the main sign',()=>{
 const t=m02TransitShaftPlan(lobby);assert.equal(t.length,2);
 for(const p of t){
  const vertices=p.rings.flat();
  assert.ok(vertices.every(([x,y,z])=>Math.abs(x)>5&&y>lobby.ceiling&&z>=lobby.z2-.98));
  assert.ok(vertices.some(([, ,z])=>z>lobby.z2+.8));
  assert.ok(vertices.every(([x])=>x>lobby.x1&&x<lobby.x2));
 }
});
test('side shafts contain recesses and a bounded set of faces',()=>{
 const triangles=[],m=new Proxy({},{get:(v,k)=>String(k)});
 const q=emitM02TransitShafts(lobby,m,(...p)=>triangles.push(p));
 assert.equal(q.shafts,2);assert.equal(q.panes,30);
 assert.equal(q.triangles,triangles.length);assert.ok(triangles.length<700);
 assert.ok(triangles.every(([m,...vs])=>!!m&&vs.flat().every(Number.isFinite)));
});
