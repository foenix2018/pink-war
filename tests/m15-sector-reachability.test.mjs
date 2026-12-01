import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {spacePlan} from '../dist/m15-spaces.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {auditSectorReachability} from '../dist/sector-reachability-audit.js';
test('M15 candidate side rooms and authored objectives are reachable on each floor grid',()=>{
 const p=spacePlan(),cols=m15WorldCollisions(),reports=L.FLOORS.map(f=>auditSectorReachability(f,cols,[...p.rooms,...p.shelters],L.INTERACTIONS));
 assert.equal(reports.length,9);assert.equal(reports.flatMap(r=>r.rooms).length,p.rooms.length+p.shelters.length);
 for(const r of reports){for(const v of r.rooms)assert.ok(v.reachableCells>0,v.id);for(const v of r.objectives)assert.ok(v.reachable,v.id);}
 assert.equal(new Set(reports.flatMap(r=>r.objectives).map(o=>o.id)).size,23);
});
