import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {isM13AccessProp253} from '../dist/m13-infiltration-v253.js';
import {m13CheckpointMode} from '../dist/m13-checkpoint-plan.js';
import {DETAIL_PROPS,DRESS_PROPS,buildCollisions,createTraversal,INTERACTIONS} from '../dist/m13-layout.js';

test('the three altered props retain the same anchored collision footprints',()=>{
 const p=[...DETAIL_PROPS,...DRESS_PROPS].filter(f=>isM13AccessProp253(f.id));
 assert.deepEqual(p.map(x=>x.id),['security-desk','v4-access-1','v4-access-2']);
 assert.deepEqual(p.map(x=>[x.x,x.y,x.z]),[[-109,8,61],[-89,8,59],[-109,8,51]]);
 const collision=buildCollisions();
 for(const x of p)assert.ok(collision.some(b=>b.kind===x.id&&b.x===x.x&&b.z===x.z&&b.hx===x.w/2&&b.hz===x.d/2));
});
test('the briefing route stays clear and the console follows the existing access rules',()=>{
 const path=createTraversal();
 for(let z=57;z<=79;z+=.5)assert.equal(path.height(-100,z,0,8.1),8);
 assert.equal(INTERACTIONS[0].id,'access');
 assert.deepEqual([[],['security'],['security','security-data']].map(m13CheckpointMode),['controle','relais','autorise']);
 const art=readFileSync(new URL('../dist/m13-art.js',import.meta.url),'utf8');
 assert.match(art,/checkpoint.update\(presentation\?\.done\);access253.update\(presentation\?\.done\)/);
});
test('both Blender profiles batch the five surfaces with the screen inside the worktop clearance',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit253/controle-infiltration-v253'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<12000);const glb=gunzipSync(buf);assert.ok(glb.length<70000);
  const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const p=model.meshes.flatMap(m=>m.primitives);
  assert.equal(model.materials.length,5);
  assert.ok(model.materials.some(m=>/Statut du controle/.test(m.name)));
  assert.ok(p.reduce((a,b)=>a+model.accessors[b.indices].count/3,0)<600);
 }
});
