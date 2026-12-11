import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {createM13QuarantineEquipment,isM13QuarantineEquipment,quarantineEquipmentMode} from '../dist/m13-quarantine-equipment.js';

const mats=()=>({dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial(),rust:new T.MeshStandardMaterial()});
test('quarantine equipment: replacement stays in the four original footprints away from the access path',async()=>{
 const sites=L.ANNEX_PROPS.filter(p=>isM13QuarantineEquipment(p.id)),root=new T.Group();
 assert.equal(sites.length,4);assert.ok(sites.every(s=>s.y===14));
 const buffer=Uint8Array.from(await readFile(new URL('../dist/assets/m13/quarantine-equipment.pwm.gz',import.meta.url))).buffer;
 const a=createM13QuarantineEquipment(T,root,mats(),L.ANNEX_PROPS,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,11);assert.ok(a.stats().triangles<8000);assert.ok(a.stats().bytes<46000);
 const mat=new T.Matrix4();
 for(const o of root.children[0].children.filter(o=>/^(cab|filter) \/ /.test(o.name))){
  const site=sites.filter(p=>o.name.startsWith('cab')?p.id.includes('-cab-'):p.id.includes('-machine-'));
  o.geometry.computeBoundingBox();
  for(const [i,p] of site.entries()){
   o.getMatrixAt(i,mat);const b=o.geometry.boundingBox.clone().applyMatrix4(mat);
   assert.ok(b.min.x>=p.x-p.w/2-.012&&b.max.x<=p.x+p.w/2+.012);
   assert.ok(b.min.z>=p.z-p.d/2-.012&&b.max.z<=p.z+p.d/2+.012);
   assert.ok(b.min.y>=p.y-.012&&b.max.y<=p.y+p.h+.012);
  }
 }
 assert.equal(quarantineEquipmentMode([]),'surveillee');
 a.update(['quarantine']);assert.equal(a.stats().state,'ouverte');
 a.update(['quarantine','quarantine-data']);assert.equal(a.stats().state,'liberee');
 a.dispose();assert.equal(root.children.length,0);
});
test('quarantine equipment: failure to load artwork leaves three batches of physical fallback',async()=>{
 const a=createM13QuarantineEquipment(T,new T.Group(),mats(),L.ANNEX_PROPS,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');assert.equal(a.stats().batches,3);a.dispose();
});
