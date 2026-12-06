import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STORY_PROPS} from '../dist/m20-layout.js';

test('Blender relay turbine fits the original prop envelope and the mobile budget',()=>{
 const asset=readFileSync(new URL('../dist/assets/m20-relay/turbine-relais.glb',import.meta.url));
 const bounds=STORY_PROPS.find(x=>x.id==='story-2-0');
 assert.equal(bounds.kind,'turbine');
 assert.equal(asset.toString('ascii',0,4),'glTF');assert.equal(asset.readUInt32LE(4),2);
 assert.ok(asset.length<245000);
 const d=JSON.parse(asset.toString('utf8',20,20+asset.readUInt32LE(12))), prim=d.meshes.flatMap(m=>m.primitives);
 assert.equal(prim.length,5);assert.equal(d.materials.length,5);
 assert.equal(d.images?.length??0,0);
 let triangles=0,minY=Infinity;
 for(const p of prim){
  assert.ok(p.attributes.TEXCOORD_0>=0);
  const g=d.accessors[p.attributes.POSITION];triangles+=d.accessors[p.indices].count/3;
  assert.ok(g.min[0]>=-bounds.w/2&&g.max[0]<=bounds.w/2);
  assert.ok(g.min[2]>=-bounds.d/2&&g.max[2]<=bounds.d/2);
  assert.ok(g.min[1]>=-.001&&g.max[1]<=bounds.h);minY=Math.min(minY,g.min[1]);
 }
 assert.ok(minY<.001);assert.ok(triangles<4100);
});
