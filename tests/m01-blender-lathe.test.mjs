import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {M01_LATHE,streamM01Lathe} from '../dist/m01-blender-lathe.js';

test('Blender lathe sits within the original workshop envelope with four PBR batches',()=>{
 const asset=readFileSync(new URL('../dist/assets/m01-workshop/lathe.glb.gz',import.meta.url));
 assert.ok(asset.length<32000);
 const glb=gunzipSync(asset);
 assert.equal(glb.subarray(0,4).toString(),'glTF');
 const doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
 const parts=doc.meshes.flatMap(m=>m.primitives);
 const tris=parts.reduce((sum,p)=>sum+doc.accessors[p.indices].count/3,0);
 assert.equal(parts.length,4);assert.ok(tris>1200&&tris<2500);
 assert.ok(doc.materials.some(m=>m.pbrMetallicRoughness.metallicFactor>.7));
 assert.ok(!doc.images);
 const {x,z}=M01_LATHE, solid=createLevel1Obstacles().find(o=>o.x===x&&o.z===z&&o.cover);
 assert.ok(solid);
 let floor=10;
 for(const p of parts){
  const pos=doc.accessors[p.attributes.POSITION];
  assert.ok(Math.max(Math.abs(pos.min[0]),Math.abs(pos.max[0]))<=solid.hx+.002);
  assert.ok(Math.max(Math.abs(pos.min[2]),Math.abs(pos.max[2]))<=solid.hz+.03);
  assert.ok(pos.min[1]>=-.001&&pos.max[1]<2);
  floor=Math.min(floor,pos.min[1]);
 }
 assert.ok(Math.abs(floor)<.001);
});

test('far from the workshop, streaming does not start',()=>{
 const lathe=streamM01Lathe(null,null);
 lathe.update({x:-42,z:56});lathe.update({x:-90,z:80});lathe.update(null);
 assert.equal(lathe.stats(),'idle');
 lathe.dispose();lathe.update({x:-62,z:26});
 assert.equal(lathe.stats(),'idle');
});
