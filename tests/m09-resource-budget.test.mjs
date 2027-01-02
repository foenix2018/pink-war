import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM09TextureSources,createM09PetalBudget,readM09Compiled} from '../dist/m09-resource-budget.js';
test('Same image/color uses one decode and Source, exact different per-view repeat retained',async()=>{
 let loads=0;const loader={async loadAsync(){loads++;return new T.Texture({width:512,height:512});}};
 const pool=createM09TextureSources({loader}),[a,b,c]=await Promise.all([pool.view('tile.jpg',true),pool.view('tile.jpg',true),pool.view('tile.jpg',false)]);
 a.repeat.setScalar(.24);b.repeat.setScalar(.68);c.repeat.setScalar(.4);assert.equal(loads,2);assert.equal(a.source,b.source);assert.notEqual(a.source,c.source);assert.equal(a.repeat.x,.24);assert.equal(b.repeat.x,.68);assert.equal(pool.stats().sharedViews,1);assert.equal(pool.stats().avoidedMipRGBABytes,1398101);
});
test('N09 original PWM bytes preserved by streaming gzip and already decoded HTTP',async()=>{
 const raw=Buffer.concat([Buffer.from('PWM1'),Buffer.alloc(64,7)]),compressed=gzipSync(raw);
 for(const bytes of [raw,compressed]){
  const chunks=[bytes.subarray(0,1),bytes.subarray(1,3),bytes.subarray(3)];
  const r=new Response(new ReadableStream({pull(c){if(chunks.length)c.enqueue(chunks.shift());else c.close();}}));
  const result=await readM09Compiled(T,r,(_,buffer)=>({data:Buffer.from(buffer.slice(0))}));assert.deepEqual(result.data,raw);assert.equal(result.downloadBytes,bytes.length);assert.equal(result.decodedBytes,raw.length);
 }
});
test('Petal envelope covers every animation pose with exact bounds, skip only outside frustum',()=>{
 const origins=[{x:-8,y:49,z:-102,phase:.7},{x:10,y:67,z:-119,phase:7.8}],p=createM09PetalBudget(T,origins);
 for(let t=0;t<100;t+=.1)for(const o of origins){
  const fall=(t*.65+o.phase)%20,pos=new T.Vector3(o.x+Math.sin(t*.3+o.phase)*2,o.y-fall,o.z+Math.cos(t*.2+o.phase)*2);
  assert.ok(p.box.containsPoint(pos));
 }
 const camera=new T.PerspectiveCamera(54,1,.1,250),mesh=new T.Object3D();
 camera.position.set(0,50,0);camera.lookAt(0,50,-100);assert.equal(p.visible(camera,mesh),true);
 camera.lookAt(0,50,100);assert.equal(p.visible(camera,mesh),false);
 assert.equal(p.visible(new T.ArrayCamera([camera]),mesh),true);assert.equal(p.visible(null,mesh),true);
});
