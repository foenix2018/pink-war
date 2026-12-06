import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {M20_WORKSHOP,M20_WORKSHOP_RADIUS,workshopDistance} from '../dist/m20-workshop.js';
import {STORY_PROPS} from '../dist/m20-layout.js';

test('Blender replacements stay inside the nine original prop envelopes',()=>{
 const byteCounts=new Map(),sectors=new Set();
 for(const [id,{kind}] of Object.entries(M20_WORKSHOP)){
  const extents=STORY_PROPS.find(x=>x.id===id);assert.ok(extents,id);
  assert.equal(kind,extents.kind);sectors.add(extents.sector);
  const zipped=readFileSync(new URL('../dist/assets/m20-workshop/'+kind+'.glb.gz',import.meta.url));
  byteCounts.set(kind,zipped.length);
  const glb=gunzipSync(zipped);assert.equal(glb.toString('ascii',0,4),'glTF');
  const g=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))),p=g.meshes.flatMap(m=>m.primitives);
  assert.equal(g.images?.length??0,0);assert.equal(p.length,1);assert.equal(g.materials.length,1);
  assert.ok(p[0].attributes.COLOR_0>=0);
  assert.ok(p[0].attributes.TEXCOORD_0>=0,kind+' has an atlas unwrap');
  assert.ok(g.accessors[p[0].indices].count/3<2800);
  const a=g.accessors[p[0].attributes.POSITION],epsilon=.002;
  for(const [dim,size,origin] of [[0,extents.w,-extents.w/2],[1,extents.h,0],[2,extents.d,-extents.d/2]]){
   assert.ok(a.min[dim]>=origin-epsilon&&a.max[dim]<=origin+size+epsilon,[id,dim,a.min[dim],a.max[dim],size].join(' '));
  }
  assert.ok(a.min[1]<epsilon,id+' anchors to the existing floor');
 }
 assert.equal(sectors.size,9);assert.equal(byteCounts.size,14);
 assert.ok([...byteCounts.values()].reduce((a,b)=>a+b,0)<205000);
});
test('loaded-by-distance equipment uses world horizontal position',()=>{
 const p={x:22,z:24};
 assert.equal(workshopDistance({x:22,y:48,z:24},p),0);
 assert.ok(workshopDistance({x:22,z:100},p)>=M20_WORKSHOP_RADIUS);
});
