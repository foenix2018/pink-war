import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {createM13TruthEquipment,isM13TruthEquipment,truthEvidenceState,TRUTH_ASSET} from '../dist/m13-truth-equipment.js';

const mats=()=>({dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()});
test('Vérité: Blender replacements stay inside both original colliders and meet the asset budget',async()=>{
 const sites=L.DETAIL_PROPS.filter(p=>isM13TruthEquipment(p.id)),root=new T.Group();
 assert.deepEqual(sites.map(s=>s.id),['truth-console','truth-transformer']);
 const buffer=Uint8Array.from(await readFile(TRUTH_ASSET)).buffer;
 const a=createM13TruthEquipment(T,root,mats(),L.DETAIL_PROPS,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.ok(a.stats().triangles<4000);assert.ok(a.stats().bytes<42000);
 const groups=root.children[0].children.filter(o=>o.isGroup);
 for(const p of sites){
  const group=groups.find(g=>g.name===p.id);assert.ok(group);
  const b=new T.Box3().setFromObject(group);
  assert.ok(b.min.x>=p.x-p.w/2-.012&&b.max.x<=p.x+p.w/2+.012,p.id+': X');
  assert.ok(b.min.z>=p.z-p.d/2-.012&&b.max.z<=p.z+p.d/2+.012,p.id+': Z');
  assert.ok(b.min.y>=p.y-.012&&b.max.y<=p.y+p.h+.012,p.id+': Y');
 }
 a.update(['verite']);assert.equal(a.stats().state,'ANALYSE VALIDÉE');
 a.update(['verite','truth-data']);assert.equal(a.stats().state,'COPIE SÉCURISÉE');
 a.update([]);assert.equal(a.stats().state,'ARCHIVES SCELLÉES');
 a.dispose();assert.equal(root.children.length,0);
});
test('Vérité: unrelated actions reveal nothing and asset failure keeps the display supported',async()=>{
 assert.equal(truthEvidenceState(['quarantine-data']),'ARCHIVES SCELLÉES');
 const root=new T.Group(),a=createM13TruthEquipment(T,root,mats(),L.DETAIL_PROPS,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');
 assert.ok(root.getObjectByName('truth-console').children.length>=6);
 a.dispose();
});
