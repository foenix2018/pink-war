import test from 'node:test';
import assert from 'node:assert/strict';
import {ARCHIVE} from '../dist/m20r-archive-plan.js';
import {VEILLE as V} from '../dist/m20r-veille-plan.js';
import {cover,createRefuge,moveRefuge} from '../dist/m20r-refuge-plan.js';
const walk=(p,s,x,z)=>moveRefuge(p,x-p.x,z-p.z,s.open,s.galleryOpen,s.relayOpen,s.pinkOpen,s.archiveOpen,s.veilleOpen);
const near=(a,b)=>Math.abs(a-b)<1e-8;
test('The previous archive save enters the hall on a continuous deck between the benches',()=>{
 const s=createRefuge(16),p={x:ARCHIVE.finish.x,z:ARCHIVE.finish.z};
 walk(p,s,p.x,-234.84);assert.ok(near(p.z,-234.84));
 for(let z=ARCHIVE.finish.z;z>-238.9;z-=.25)assert.ok(cover(p.x,z));
 walk(p,s,-1.55,-234.84);assert.ok(s.near(p));
 walk(p,s,p.x,-237.4);assert.ok(p.z>-235.38,'memorial must be solid');
 const bench={x:4.65,z:-225.5};walk(bench,s,bench.x,-229);assert.ok(bench.z>-226.98);
});
test('Both distinct memorials must be visited before release; the moving door clears the player',()=>{
 const s=createRefuge(16),p={x:4.65,z:-234.84};
 assert.equal(s.interact(p),false);p.x=-1.55;assert.ok(s.interact(p));p.x=4.65;assert.ok(s.interact(p));
 p.x=9.38;p.z=V.release.z;assert.ok(s.interact(p));assert.equal(s.stage,19);
 p.x=V.gate.x;p.z=-237.0;walk(p,s,p.x,V.finish.z);assert.ok(p.z>-238.45);
 s.tick(2.07);assert.equal(s.veilleOpen,false);s.tick(.11);assert.ok(s.veilleOpen);
 walk(p,s,p.x,V.finish.z);assert.ok(s.interact(p));assert.equal(s.stage,20);
 const done=createRefuge(s.stage);assert.ok(done.veilleOpen&&done.archiveOpen);
});
