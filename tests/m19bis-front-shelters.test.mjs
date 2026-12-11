import {gunzipSync} from 'node:zlib';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BUNKERS} from '../dist/m19bis-front-plan.js';
import {SHELTER_FURNITURE,shelterFurnitureCollision} from '../dist/m19bis-front-shelter-plan.js';
import {height} from '../dist/m19bis-layout.js';

test('Blender shelter kits are distinct, texture-free and bounded for mobile loading',()=>{
 const packed=readFileSync(new URL('../dist/assets/m19bis/front-shelters.glb.gz',import.meta.url));
 assert.ok(packed.length<65000);const bytes=gunzipSync(packed);
 assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.length,387192);
 const meta=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(meta.images?.length??0,0);
 assert.ok(meta.meshes.length<=15);
 for(const {node} of Object.values(SHELTER_FURNITURE)){
  const fixture=meta.nodes.find(n=>n.name===node);
  assert.ok(fixture.children.length>=5&&fixture.children.length<=8);
 }
});

test('shelter furniture sits at the floor line, beyond the doorway-to-rear lane',()=>{
 for(const b of BUNKERS){
  const y=height(b.x,b.z),fixtures=shelterFurnitureCollision(b,y);
  assert.equal(fixtures.length,2);
  for(const p of fixtures){
   assert.ok(p.x-p.hx>=b.x+1.90||p.x+p.hx<=b.x-1.90);
   assert.ok(Math.abs(p.x-b.x)+p.hx<=b.hw-.5);
   assert.ok(Math.abs(p.z-b.z)+p.hz<=b.hd-.45);
   assert.ok(Math.abs(p.y-height(p.x,p.z))<.09);
  }
 }
});
