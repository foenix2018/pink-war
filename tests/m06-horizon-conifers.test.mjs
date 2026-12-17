import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {classifyFoundryConifers,PLAY_HALF} from '../dist/m06-horizon.js';
const root=new URL('../',import.meta.url),read=p=>file(new URL(p,root));
const source=read('dist/m06-horizon.js').toString();
const zip=read('dist/assets/m06/models/horizon-conifers.glb.gz'),data=gunzipSync(zip);
const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));

test('three distinct Blender crowns are exported with close and distant variants and baked colors',()=>{
 assert.match(gltf.asset.generator,/Blender/);
 assert.equal(gltf.nodes.length,6);
 assert.ok(zip.length<250_000);
 assert.equal(gltf.images.length,4);
 const model=new Map(gltf.nodes.map(n=>[n.name,gltf.meshes[n.mesh].primitives]));
 const caps=new Set();
 for(let i=0;i<3;i++){
  const [a,leaf]=model.get('Proche '+i),[b]=model.get('Loin '+i);
  assert.notEqual(a.attributes.COLOR_0,undefined);
  assert.notEqual(leaf.attributes.TEXCOORD_0,undefined);
  assert.notEqual(b.attributes.TEXCOORD_0,undefined);
  assert.ok(gltf.accessors[leaf.indices].count/3>=650);
  assert.equal(gltf.accessors[b.indices].count/3,6);
  assert.ok(gltf.accessors[a.attributes.POSITION].min[1]<0,'root below local ground');
  caps.add(gltf.accessors[a.attributes.POSITION].max[1].toFixed(1));
 }
 assert.equal(caps.size,3);
});
test('original root positions remain fixed; nearest trees are prioritized, low mode is capped',()=>{
 const points=Array.from({length:220},(_,i)=>({x:PLAY_HALF+2+(i*19%220),z:0,h:2,i}));
 const low=classifyFoundryConifers(points,true),hd=classifyFoundryConifers(points,false);
 for(const [i,p] of low.entries())assert.deepEqual({x:p.x,z:p.z,h:p.h,i:p.i},points[i]);
 assert.equal(low.filter(p=>p.near).length,26);
 assert.equal(hd.filter(p=>p.near).length,86);
 assert.equal(new Set(low.filter(p=>p.near).map(p=>p.variant)).size,3);
 const farthestNear=Math.max(...low.filter(p=>p.near).map(p=>p.x));
 const closestFar=Math.min(...low.filter(p=>!p.near).map(p=>p.x));
 assert.ok(farthestNear<closestFar);
 assert.deepEqual(classifyFoundryConifers(points,true),low);
});
test('forest matrices are static and replacement retains the offline fallback',()=>{
 const fn=source.slice(source.indexOf('async function prepareForest'),source.indexOf('// ---------- Slag fractures'));
 assert.match(fn,/instances.computeBoundingSphere/);
 assert.match(fn,/alphaTest:map/);
 assert.match(fn,/mesh.removeFromParent\(\)/);
 assert.match(fn,/Conifères de repli/);
 assert.doesNotMatch(fn,/animated.push/);
});
