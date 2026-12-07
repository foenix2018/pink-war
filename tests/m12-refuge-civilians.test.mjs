import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {REFUGEE_PLAN,refugeePose} from '../dist/m12-refuge-civilians.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';

test('Blender source exports three distinct pose-native civilian rigs in forty meshes or less',()=>{
 const packed=readFileSync(new URL('../dist/assets/campaign-crowd/triage.glb.gz',import.meta.url));
 assert.ok(packed.length<190000);const bytes=gunzipSync(packed);
 assert.equal(bytes.toString('ascii',0,4),'glTF');assert.ok(bytes.length<450000);
 const json=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(json.materials.length,1);assert.ok(json.meshes.length<=40);
 for(const p of REFUGEE_PLAN){
  const n=json.nodes.find(o=>o.name===p.id);assert.ok(n);
  for(const bone of ['Pelvis','Chest','Head','ElbowR','KneeL','FootL'])assert.ok(json.nodes.some(o=>o.name===p.id+'_'+bone));
 }
 assert.ok(json.meshes.every(m=>m.primitives.length===1&&Number.isInteger(m.primitives[0].attributes.COLOR_0)));
});
test('all civilian paths stay on the raised deck, inside the ward before leaving, and clear the real triage posts',()=>{
 const t=createTraversal(),walls=buildCollisions().filter(o=>!o.walkableSurface);
 for(let i=0;i<REFUGEE_PLAN.length;i++){
  const ward=refugeePose(i,'sync',5);assert.ok(Math.hypot(ward.x-5,ward.z+44)<5.2);
  assert.ok(ward.crouch>.5);const exit=refugeePose(i,'assault',9);assert.ok(exit.x<-3);
  assert.deepEqual(refugeePose(i,'memory',1).x,exit.x);
  for(const m of ['sync','assault'])for(let k=0;k<=80;k++){
   const p=refugeePose(i,m,k*.12);
   assert.ok(Math.abs(t.height(p.x,p.z,0,16.2)-p.y)<.13,JSON.stringify(p));
   assert.deepEqual(walls.filter(o=>bodyOverlapsHeight({...p,elevation:p.y},o)&&footprintContains(o,p.x,p.z,.23)).map(o=>o.kind),[],i+' '+m+' '+JSON.stringify(p));
  }
 }
});
