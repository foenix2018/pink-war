import test from 'node:test';
import assert from 'node:assert/strict';
import {planM11ControlTowers,attachM11ControlTowers} from '../dist/m11-control-towers.js';
import {M11_SPILL_BAYS,m11ButtressProfile,M11_DAM_BOTTOM,M11_DAM_CROWN} from '../dist/m11-gorge-structure.js';
import {FLOORS,CREST_RAILS} from '../dist/m11-layout.js';
test('the two unequal profiles grow from real buttresses outside the playable crest',()=>{
 const towers=planM11ControlTowers();
 assert.deepEqual(towers.map(t=>t.x),[M11_SPILL_BAYS[0],M11_SPILL_BAYS[4]]);
 assert.notDeepEqual(towers[0].profile,towers[1].profile);
 const edge=Math.max(...CREST_RAILS.flat().map(p=>p[2]));
 assert.equal(FLOORS.find(f=>f.id==='barrage').height,25);
 for(const t of towers){
  const root=t.sections[0],y=root[0][1],v=(y-M11_DAM_BOTTOM)/(M11_DAM_CROWN-M11_DAM_BOTTOM);
  assert.ok(root.some(([x,,z])=>Math.abs(x-t.x)<m11ButtressProfile(v).half&&z<m11ButtressProfile(v).front));
  assert.ok(t.sections.slice(3).flat().every(([,y,z])=>y>25&&z>edge));
  assert.ok(Math.max(...t.sections.flat().map(p=>p[1]))>40);
 }
});
test('both cabins have recessed glazing and make bounded geometry on low',()=>{
 const args={quads:[],rods:[],cylinders:[]};
 const k={sector(){},quad(...p){args.quads.push(p);},rod(...p){args.rods.push(p);},cylinder(...p){args.cylinders.push(p);}};
 const r=attachM11ControlTowers(k,{low:true});
 assert.equal(r.towers,2);assert.ok(r.glazedBays>=16);
 assert.equal(args.quads.filter(p=>['civicWarm','warmglass'].includes(p[4])).length,r.glazedBays);
 assert.ok(args.quads.length<650&&args.rods.length<60&&args.cylinders.length===4);
 for(const [a,b,c,d] of args.quads)assert.ok([a,b,c,d].flat().every(Number.isFinite));
});
