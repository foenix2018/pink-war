import test from 'node:test';
import assert from 'node:assert/strict';
import {CONCEPT_SECTORS,CONCEPT_VIEWS,CONCEPT_SOLIDS,conceptColliders} from '../dist/m16-concept-plan.js';
import {CARRIER} from '../dist/m16-concept-luminaire-mesh.js';
import {FLOORS,GUIDES,INTERACTIONS,buildCollisions,groundSample} from '../dist/m16-layout.js';

test('la planche et la campagne ont neuf zones dans le même ordre',()=>{
 assert.deepEqual(CONCEPT_SECTORS,FLOORS.map(f=>f.id));
 assert.equal(CONCEPT_VIEWS.length,9);
 assert.ok(CONCEPT_VIEWS.every(([_,a,b])=>a.length===3&&b.length===3&&[...a,...b].every(Number.isFinite)));
 assert.ok(CARRIER.index.length>250&&CARRIER.index.every(i=>i<CARRIER.position.length/3));
});
test('les solides de la tour, du hangar et du tunnel ne touchent ni la ligne d’objectif ni son dégagement',()=>{
 const sceneCollisions=buildCollisions();
 const cs=conceptColliders();
 const points=GUIDES.flatMap(a=>a.slice(1).flatMap((p,i)=>{
  const q=a[i],n=Math.max(1,Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/.5));
  return Array.from({length:n+1},(_,j)=>[q.x+(p.x-q.x)*j/n,q.z+(p.z-q.z)*j/n]);
 }));
 for(const c of cs){
  assert.deepEqual(sceneCollisions.find(o=>o.id===c.id),c);
  if(c.y>17)continue;
  assert.ok(c.y>=groundSample(c.x,c.z)-.04,c.id);
  for(const [x,z] of points)assert.ok(Math.abs(c.x-x)>c.hx+1.3||Math.abs(c.z-z)>c.hz+1.3,c.id);
  for(const p of INTERACTIONS)assert.ok(Math.abs(c.x-p.x)>c.hx+.8||Math.abs(c.z-p.z)>c.hz+.8,c.id);
 }
 const dock=CONCEPT_SOLIDS.filter(p=>p.id.startsWith('evac-hangar-'));
 assert.equal(dock.length,4);assert.ok(dock.every(p=>p.x-p.w/2>149));
});
