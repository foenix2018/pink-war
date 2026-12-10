import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CHECKPOINT_TOWERS,CONTROL_LIGHTS,CHECKPOINT_GANTRY,m13CheckpointMode} from '../dist/m13-checkpoint-plan.js';
import {CHECKPOINT_MODEL,createM13Checkpoint} from '../dist/m13-checkpoint.js';
import {START,ROUTE,Y,walkSurfaces,buildCollisions} from '../dist/m13-layout.js';
import {footprintContains} from '../dist/world-collision.js';

test('Blender gate stays on its real foundations and visually bridges the route overhead',()=>{
 assert.equal(CHECKPOINT_TOWERS.length,2);
 const cols=buildCollisions(),g=CHECKPOINT_GANTRY;
 for(const p of CHECKPOINT_TOWERS){
  assert.ok(walkSurfaces(p.x,p.z).some(s=>s.height===p.y));
  assert.ok(cols.some(o=>o.kind===p.id&&o.x===p.x&&o.y===p.y&&o.hx===p.w/2&&o.hz===p.d/2&&o.height===p.h));
  assert.ok(Math.abs(g.x-p.x)<g.width/2);
 }
 const route=ROUTE.slice(0,2);
 assert.equal(START.z,route[0][2]);assert.equal(g.x,route[0][0]);
 assert.ok(route[0][2]>g.z&&route[1][2]<g.z);
 assert.ok(g.raisedUnder>8&&cols.every(c=>c.kind.startsWith('gate-')?!footprintContains(c,g.x,g.z,1):true));
 for(const b of CONTROL_LIGHTS)assert.ok(b.y>Y+8);
});
test('authored checkpoint is batched, with translucent observation panes and a cosmetic signal only',async()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=readFileSync(CHECKPOINT_MODEL),phys=JSON.stringify(buildCollisions());
 const renderer=createM13Checkpoint(T,root,mats,{fetchImpl:async()=>new Response(bytes)});
 assert.ok(await renderer.ready);
 assert.deepEqual(renderer.stats(),{mode:'blender',state:'controle',triangles:2620,bytes:bytes.length,batches:5,towers:2});
 const glass=root.children[0].children[0].children.find(o=>o.material.transparent);
 assert.ok(glass&&!glass.material.depthWrite);
 renderer.update(['security']);assert.equal(renderer.stats().state,'relais');
 renderer.update(['security','security-data']);assert.equal(renderer.stats().state,'autorise');
 renderer.update();assert.equal(renderer.stats().state,'controle');assert.equal(JSON.stringify(buildCollisions()),phys);
 renderer.dispose();assert.equal(root.children.length,0);
 assert.equal(m13CheckpointMode(['bio']),'controle');
 const fallback=createM13Checkpoint(T,root,mats,{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');
 fallback.dispose();
});
