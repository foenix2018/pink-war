import test from 'node:test';
import assert from 'node:assert/strict';
import {FREIGHT_GANTRY} from '../dist/m03-coherence.js';
import {planM03FreightTruss,emitM03FreightTruss} from '../dist/m03-freight-truss.js';
test('the open roof is above the original gantry and follows the old piers',()=>{
 const p=planM03FreightTruss(FREIGHT_GANTRY);
 assert.deepEqual(p.piers.map(o=>o.x),[FREIGHT_GANTRY.x1,FREIGHT_GANTRY.x2]);
 assert.equal(p.bays.length,11);
 assert.ok(p.bays.every(({bottom})=>bottom>FREIGHT_GANTRY.height));
 assert.ok(p.bays[5].top-p.bays[0].top>3);
});
test('the new steelwork is finite; the full hoist rail stays inside the same clearance',()=>{
 const rods=[],pieces=[];
 const q=emitM03FreightTruss(FREIGHT_GANTRY,{M:new Proxy({},{get:(v,k)=>String(k)}),rod:(...a)=>rods.push(a),piece:(...a)=>pieces.push(a)});
 const [m,dimensions,xyz]=pieces.at(-1),s=FREIGHT_GANTRY;
 assert.deepEqual(dimensions,[s.x2-s.x1,.15,.65]);assert.equal(xyz[1],s.height-.08);
 assert.equal(q.bays,10);assert.ok(rods.length>80&&rods.length<180);
 assert.ok(rods.every(([,a,b])=>[...a,...b].every(Number.isFinite)));
});
