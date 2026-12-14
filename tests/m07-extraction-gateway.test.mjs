import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COURT,walkHeight,buildCollisions} from '../dist/m07-layout.js';
import {buildM07ExtractionGateway,m07ExtractionGatewayPlan,southGatewayBodies} from '../dist/m07-extraction-gateway.js';

test('the gateway sits on the low wall and keeps the full ten-metre opening free',()=>{
 const g=m07ExtractionGatewayPlan(COURT);
 assert.deepEqual(g.opening,[66,76]);
 assert.ok(g.anchors[0]+.345<66&&g.anchors[1]-.345>76);
 assert.ok(g.base<COURT.y+1&&g.base>COURT.y+.92);
 assert.ok(g.ridge.filter(([x])=>x>=66&&x<=76).every(([x,y])=>y-walkHeight(x,32)>2.9));
});

test('the cover, steel flanges and bolted saddles are real lightweight geometry',()=>{
 const parts=[],materials=Object.fromEntries(['metal','dark','concrete','rust'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=buildM07ExtractionGateway(T,{court:COURT,parts,materials,low:true});
 assert.equal(r.roofFacets,6);assert.equal(r.anchors,2);assert.ok(r.materials<=7);
 const count=parts.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
 assert.ok(count>=400&&count<2300);assert.equal(count,r.triangles);
 for(const m of parts){assert.ok(m.isMesh&&!m.isLight);m.geometry.dispose();}
 for(const m of Object.values(materials))m.dispose();
});

test('two supports stay on the original walls while the beam envelope is overhead only',async()=>{
 const {segmentBox,bodyOverlapsHeight}=await import('../dist/world-collision.js');
 const {moveInArena}=await import('../dist/game-logic.js');
 const {m07ExitLane}=await import('../dist/m07-exit-connection.js');
 const spec=southGatewayBodies(COURT),obs=buildCollisions();
 assert.equal(spec.filter(b=>!b.serverElevated).length,2);
 assert.equal(spec.filter(b=>b.serverElevated).length,18);
 for(const b of spec.filter(b=>!b.serverElevated))assert.ok(b.x+b.hx<66||b.x-b.hx>76);
 assert.ok(obs.some(b=>b.id==='m07-portique-bac-3'));
 const roof=spec.find(b=>b.id==='m07-portique-bac-3'),x=roof.x;
 assert.ok(!bodyOverlapsHeight({x,elevation:walkHeight(x,32),z:32},roof));
 assert.ok(segmentBox({x,z:32,y:roof.y+1},{x,z:32,y:roof.y-.12},roof)!==null);
 for(const [a,b] of [[30.15,38.50],[38.50,30.15]]){
  const at=z=>m07ExitLane(z)?.x??71.20;
  const p={x:at(a),z:a,elevation:walkHeight(at(a),a),grounded:true};
  for(let i=1;i<=180;i++){
   const z=a+(b-a)*i/180,x=at(z);
   p.elevation=walkHeight(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.1,`clear under the gateway at ${x},${z}`);
  }
 }
});
