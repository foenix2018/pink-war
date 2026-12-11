import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {createM13TruthChamber,truthChamberState,TRUTH_CHAMBER_ASSET} from '../dist/m13-truth-chamber.js';

const fixture=L.MACHINES.find(s=>s.id==='truth');
const mats=()=>({steel:new T.MeshStandardMaterial()});
test('Vérité: two anonymous channels and the service hatch fit within the original chamber collision',async()=>{
 const root=new T.Group();
 const buffer=Uint8Array.from(await readFile(TRUTH_CHAMBER_ASSET)).buffer;
 const a=createM13TruthChamber(T,root,mats(),fixture,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,5);
 assert.ok(a.stats().bytes<=125000&&a.stats().triangles<=7500);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.x>=fixture.x-fixture.w/2&&b.max.x<=fixture.x+fixture.w/2);
 assert.ok(b.min.z>=fixture.z-fixture.d/2&&b.max.z<=fixture.z+fixture.d/2);
 assert.ok(b.min.y>=fixture.y&&b.max.y<=fixture.y+fixture.h);
 const pink=root.getObjectByName('Chambre / pink');const blue=root.getObjectByName('Chambre / blue');
 pink.geometry.computeBoundingBox();blue.geometry.computeBoundingBox();
 assert.ok(pink.geometry.boundingBox.max.x<blue.geometry.boundingBox.min.x);
 a.update(['verite']);assert.equal(a.stats().state,'read');
 a.update(['verite','truth-data']);assert.equal(a.stats().state,'archived');
 a.update([]);assert.equal(a.stats().state,'sealed');
 a.dispose();assert.equal(root.children.length,0);
});
test('Vérité: compact native fallback and unrelated objectives do not change the narrative state',async()=>{
 const root=new T.Group(),a=createM13TruthChamber(T,root,mats(),fixture,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');
 assert.equal(a.stats().batches,8);assert.equal(truthChamberState(['quarantine-data']),'sealed');
 a.dispose();
});
