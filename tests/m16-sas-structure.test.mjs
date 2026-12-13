import test from 'node:test';
import assert from 'node:assert/strict';
import {GATE} from '../dist/m16-objectives.js';
import {SAS_THROAT as P,throatColliders} from '../dist/m16-sas-structure-plan.js';
import {SAS_STRUCTURE} from '../dist/m16-sas-structure-mesh.js';
import {gateMotionEnvelope} from '../dist/m16-refuge-shell.js';
import {buildCollisions,objectiveStations,GUIDES} from '../dist/m16-layout.js';

test('le modèle Blender a de vrais retours et deux volumes distincts, pas une plaque devant la porte',()=>{
 for(const a of Object.values(SAS_STRUCTURE)){
  assert.ok(a.index.length>200&&a.index.length%3===0);
  assert.ok(a.index.every(i=>i>=0&&i<a.position.length/3));
  assert.ok(a.position.every(Number.isFinite));
 }
 const z=SAS_STRUCTURE.concrete.position.filter((_,i)=>i%3===2);
 assert.ok(Math.max(...z)-Math.min(...z)>2.50);
 assert.ok(P.linerFront<P.front-.55&&P.linerHead>GATE.height+.43);
});
test('les solides de la tête laissent la course originale, les commandes et le passage',()=>{
 const e=gateMotionEnvelope(GATE),existing=buildCollisions();
 for(const p of throatColliders()){
  assert.ok(p.z-p.hz>e.maxZ+(p.id==='pink-coffre-fixe'?.06:.28));
  assert.deepEqual(existing.find(c=>c.id===p.id),p);
  if(p.y<GATE.y+3){assert.ok(Math.abs(p.x-GATE.x)-p.hx>GATE.width/2+.10);}
  else assert.ok(p.y>=GATE.y+GATE.height+(p.id==='pink-coffre-fixe'?.01:.43));
 }
 const w=objectiveStations().find(p=>p.id==='gate');
 assert.equal(w.x,-151.55);assert.equal(w.z,84);
 assert.equal(GUIDES[2][1].x,GATE.x);
});
