import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AEGIS_EXTRA_SEATS,AEGIS_LIFE,refugeLifePhase,refugeBodyCue} from '../dist/aegis-refuge-life.js';
import {REFUGE_DINING_CHAIRS,REFUGE_STRUCTURE,REFUGE_STAIRS} from '../dist/aegis-refuge-layout.js';

test('AEGIS bulletin changes only after explicitly completed chapters',()=>{
 assert.equal(refugeLifePhase([1,8,11]),'quotidien');assert.equal(refugeLifePhase([1,12]),'accueil');
 assert.equal(refugeLifePhase([12,17]),'reparation');assert.equal(refugeLifePhase([12,17,20]),'veille');
 for(const phase of Object.values(AEGIS_LIFE))assert.doesNotMatch(phase.tv,/Gabrielle|Carla|sacrifice/);
});
test('dining characters use actual seats and social actors stay outside the stair route',()=>{
 for(const a of AEGIS_EXTRA_SEATS){
  assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.z)&&a.y===-4.6,a.id);
  if(a.chair){
   const b=REFUGE_DINING_CHAIRS.find(c=>c.id===a.chair);assert.ok(b);
   assert.deepEqual([a.x,a.y,a.z],[b.x,b.y,b.z]);
  }
  assert.ok(REFUGE_STAIRS.every(s=>Math.abs(a.x-s.x)>s.width/2+.24||a.z<s.z0-.25||a.z>s.z1+.25),a.id);
 }
 assert.equal(refugeBodyCue('meal',1,10,true).eat,0);
 assert.equal(refugeBodyCue('meal',1,10,false).sitting,true);
 assert.equal(refugeBodyCue('brief',1,10,false).sitting,false);
 assert.ok(REFUGE_STRUCTURE.some(o=>o.kind==='tactics'));
});
