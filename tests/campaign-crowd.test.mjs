import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CROWD_PACKS} from '../dist/campaign-crowd.js';
import {AEGIS_EXTRA_SEATS,REFUGE_CROWD_STAFF} from '../dist/aegis-refuge-life.js';
import {AEGIS_FEATURED_CAST} from '../dist/aegis-featured-cast.js';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {REFUGEE_PLAN} from '../dist/m12-refuge-civilians.js';
import {CIVIC_POSES} from '../dist/m13-civic-block.js';
import {ASSEMBLY,CIVIC_ASSEMBLY} from '../dist/m17-uprising.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const wardrobe=JSON.parse(read('tools/characters/crowd-wardrobe.json'));
const pivots=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
for(const [scene,rows] of Object.entries(wardrobe)){
 test(scene+' : every new actor has its assigned pivot rig and no texture dependencies',()=>{
  const compressed=read('dist/assets/campaign-crowd/'+scene+'.glb.gz');
  const bytes=gunzipSync(compressed);
  assert.equal(bytes.length,CROWD_PACKS[scene]);
  assert.ok(compressed.length<(scene==='planque'?800000:490000),compressed.length);
  const model=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
  assert.equal(model.images,undefined);
  assert.equal(model.materials.length,1);
  assert.equal(model.scenes[0].nodes.length,rows.length);
  for(const [id] of rows){
   const root=model.nodes.find(n=>n.name===id);assert.ok(root,id);
   for(const pivot of pivots)assert.ok(model.nodes.some(n=>n.name===id+'_'+pivot),id+'/'+pivot);
   // One draw per articulated pivot, with per-vertex fabric and skin colors.
   const byName=new Map(model.nodes.map(n=>[n.name,n]));
   let triangles=0;
   for(const name of pivots){
    const children=byName.get(id+'_'+name).children.map(i=>model.nodes[i]).filter(o=>o.mesh!=null);
    assert.equal(children.length,1);
    const [prim]=model.meshes[children[0].mesh].primitives;
    assert.ok(prim.attributes.COLOR_0>=0);
    triangles+=model.accessors[prim.indices].count/3;
   }
   assert.ok(triangles<5800,id+': '+triangles);
  }
 });
}
test('scene assignments cover every former placeholder without duplicates or replacing featured posts',()=>{
 const ids=key=>wardrobe[key].map(([id])=>id);
 assert.deepEqual(ids('triage'),REFUGEE_PLAN.map(o=>o.id));
 assert.deepEqual(ids('quartier'),CIVIC_POSES.map(o=>o.src));
 assert.deepEqual(ids('soulevement'),[...ASSEMBLY,...CIVIC_ASSEMBLY].map(o=>o.id));
 assert.deepEqual(ids('planque'),[...Object.values(REFUGE_CROWD_STAFF),...AEGIS_EXTRA_SEATS.map(o=>o.variant)]);
 for(const p of REFUGE_STAFF)assert.notEqual(Object.hasOwn(REFUGE_CROWD_STAFF,p.id),Object.hasOwn(AEGIS_FEATURED_CAST,p.id));
 const all=Object.keys(wardrobe).flatMap(ids);assert.equal(new Set(all).size,all.length);
});
