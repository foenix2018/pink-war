import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';
import {buildCollisions,createTraversal,INTERACTIONS,objectiveStations} from '../dist/m18-layout.js';
import {convergenceChoiceAt,KESSLER_MARK,helixSynopticCollisions} from '../dist/m18-prise-de-decision.js';

test('the 22-second testimony tells the human stakes before the separation without spoilers',()=>{
 assert.equal(convergenceChoiceAt(2).line.speaker,'INGÉNIEURE');
 assert.match(convergenceChoiceAt(8).line.text,/eau.*énergie.*soins/);
 assert.equal(convergenceChoiceAt(8).lit,'services');assert.equal(convergenceChoiceAt(16).lit,'separer');
 assert.equal(convergenceChoiceAt(17,true).breath,0);assert.equal(convergenceChoiceAt(22).showScene,false);
});
test('actor and panel stand on the playable floor, clear of the actual testimony station and passage',()=>{
 const t=createTraversal(),walls=buildCollisions().filter(o=>!o.walkableSurface);
 assert.equal(t.height(KESSLER_MARK.x,KESSLER_MARK.z,0,12.25),12);
 assert.deepEqual(walls.filter(o=>bodyOverlapsHeight({...KESSLER_MARK,elevation:12},o)&&footprintContains(o,KESSLER_MARK.x,KESSLER_MARK.z,.30)),[]);
 const panel=helixSynopticCollisions();
 for(const target of INTERACTIONS.filter(o=>o.id.startsWith('s4'))){
  const at=objectiveStations().find(o=>o.id===target.id);
  for(const p of [target,at.face])assert.ok(!panel.some(o=>footprintContains(o,p.x,p.z,.47)),target.id);
 }
});
test('the original Blender portrait is compact and contains the glass frames and all gesture pivots',()=>{
 const buf=readFileSync(new URL('../dist/assets/m18-convergence/adrian-kessler.glb',import.meta.url));
 const j=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
 assert.equal(buf.toString('ascii',0,4),'glTF');assert.ok(buf.length<165000);
 for(const id of ['Head','Chest','ElbowL','ElbowR'])assert.ok(j.nodes.find(n=>n.name==='ADRIAN_KESSLER_'+id));
 assert.equal(j.materials.length,1);assert.ok(j.meshes.length<=15);
});
