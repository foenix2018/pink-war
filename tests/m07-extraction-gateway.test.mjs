import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COURT,walkHeight} from '../dist/m07-layout.js';
import {buildM07ExtractionGateway,m07ExtractionGatewayPlan} from '../dist/m07-extraction-gateway.js';

test('the gateway sits on the low wall and keeps the full ten-metre opening free',()=>{
 const g=m07ExtractionGatewayPlan(COURT);
 assert.deepEqual(g.opening,[66,76]);
 assert.ok(g.anchors[0]+.345<66&&g.anchors[1]-.345>76);
 assert.ok(g.base<COURT.y+1&&g.base>COURT.y+.92);
 assert.ok(g.ridge.filter(([x])=>x>=66&&x<=76).every(([x,y])=>y-walkHeight(x,32)>2.9));
});

test('the weather cover is real batched geometry with no light and no added collision',()=>{
 const parts=[],materials=Object.fromEntries(['metal','dark','concrete','rust'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=buildM07ExtractionGateway(T,{court:COURT,parts,materials,low:true});
 assert.equal(r.roofFacets,6);assert.ok(r.materials<=4);
 const count=parts.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
 assert.ok(count>=120&&count<250);
 for(const m of parts){assert.ok(m.isMesh&&!m.isLight);m.geometry.dispose();}
 for(const m of Object.values(materials))m.dispose();
});
