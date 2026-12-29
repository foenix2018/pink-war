import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {n09ExpectedPlacements} from '../dist/m09-residual-authored.js';
import {n10ExactProfileRecord} from '../dist/m10-residual-authored.js';
const manifest=(n,tag)=>JSON.parse(readFileSync(new URL(`../dist/assets/m${n}/obj/n${n}-residual-${tag}.json`,import.meta.url)));
const source=(n)=>readFileSync(new URL(`../dist/m${n}-residual-authored.js`,import.meta.url),'utf8');
for(const tag of ['full','compact'])test(`N09 ${tag}: only the replaced pavilion's two beacon meshes may change the placement census`,()=>{
 const m=manifest('09',tag),base=Object.entries(m.roles).flatMap(([role,count])=>Array.from({length:count},()=>({role})));assert.equal(base.length,m.expectedPlacements);
 assert.deepEqual(n09ExpectedPlacements(m,base),{expected:m.expectedPlacements,adjustment:null});
 const current=[...base];current.splice(current.findIndex(c=>c.role==='objective-fixtures'),2);
 assert.deepEqual(n09ExpectedPlacements(m,current),{expected:m.expectedPlacements-2,adjustment:'pavilion-pweis-beacon-replaced'});
 assert.equal(n09ExpectedPlacements(m,base.slice(2)),null);assert.equal(n09ExpectedPlacements(m,current.slice(1)),null);assert.equal(n09ExpectedPlacements(m,[...current,{role:'roof'}]),null);
 const s=source('09');assert.match(s,/if\(!contract\|\|report\.unmatched\.length\)/);assert.ok(s.indexOf('if(!contract||report.unmatched.length)')<s.indexOf('o.geometry=part.g'));
});
test('N10 the actual current lighting batch has an exact authored key in the compact profile, never substitute a similar key or topology',()=>{
 const full=manifest('10','full'),compact=manifest('10','compact');const key='31f65417a2a5806f_s',actual={key,role:'lighting-fixtures',vertices:3912,triangles:1304};
 assert.ok(!full.audit[key]);assert.equal(n10ExactProfileRecord(actual,compact),compact.audit[key]);assert.equal(n10ExactProfileRecord(actual,full),null);
 assert.equal(n10ExactProfileRecord({...actual,key:'dc56c3f733a3066f_s'},full),null);assert.equal(n10ExactProfileRecord({...actual,role:'crown'},compact),null);assert.equal(n10ExactProfileRecord({...actual,vertices:3913},compact),null);assert.equal(n10ExactProfileRecord({...actual,triangles:1305},compact),null);
 const s=source('10');assert.match(s,/if\(candidates.length!==report.expected\|\|report.unmatched.length\)/);assert.ok(s.indexOf('if(candidates.length!==report.expected||report.unmatched.length)')<s.indexOf('o.geometry=part.g'));assert.match(s,/part.g.dispose\(\);lookup.delete\(key\)/);
});
