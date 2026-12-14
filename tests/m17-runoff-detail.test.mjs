import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.module.min.js';
import {m17RunoffPlan} from '../dist/m17-runoff-detail.js';
import {m17WallPatina,m17WallFinish,applyM17FacadePatina} from '../dist/m17-facade-patina.js';
import {ZONES} from '../dist/m17-zones-data.js';

test('eleven real street outlets drain nine sectors without points or signs in the primary passage',()=>{
 const p=m17RunoffPlan();
 assert.equal(p.length,11);assert.deepEqual([...new Set(p.map(x=>x.zone))],[1,2,3,4,5,6,7,8,9]);
 for(const x of p){
  assert.ok(Math.hypot(x.drain.x-x.outlet.x,x.drain.z-x.outlet.z)>.73);
  const a=x.wallBounds;assert.ok(Math.abs(x.pipe.x-a.x)<=a.w*.5&&Math.abs(x.pipe.z-a.z)<=a.d*.5);
  assert.ok(!ZONES[x.zone-1].colliders.some(c=>c.y<.3&&Math.abs(c.x-x.drain.x)<c.w*.5+.26&&Math.abs(c.z-x.drain.z)<c.d*.5+.26));
 }
 for(const x of p.filter(x=>x.zone===4||x.zone===5))assert.equal(x.mark,.50);
});
test('both local runoff models are original Blender GLBs within the intended street envelopes',async()=>{
 const dir=new URL('../dist/assets/m17/runoff/',import.meta.url);
 const names=(await fs.readdir(dir)).filter(n=>n.endsWith('.glb.gz'));
 assert.deepEqual(names.sort(),['street-drain.glb.gz','wall-downspout.glb.gz']);
 let size=0;
 for(const n of names){
  const packed=await fs.readFile(new URL(n,dir));size+=packed.length;
  const raw=gunzipSync(packed);assert.equal(raw.toString('utf8',0,4),'glTF');
  const g=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
  assert.match(g.asset.generator,/Blender/);
  const p=g.meshes.flatMap(m=>m.primitives);
  assert.equal(p.length,6);
  assert.ok(p.reduce((a,v)=>a+g.accessors[v.indices].count/3,0)<5500);
  assert.ok(!g.buffers.some(x=>x.uri)&&!(g.images||[]).some(x=>x.uri));
 }
 assert.ok(size<100000);
});

test('the facade patina is world-scale, heavier at the wall foot and does not tint signage or paving',()=>{
 assert.ok(m17WallFinish('Pierre bloc AEGIS'));
 assert.ok(!m17WallFinish('Pochoir contrôlé ORDRE'));
 assert.ok(!m17WallFinish('Pavés du carrefour'));
 const foot=m17WallPatina(-145,.22,95,true),top=m17WallPatina(-145,6.35,95,true);
 assert.ok(foot.every((v,i)=>v<top[i]));
 assert.deepEqual(m17WallPatina(-145,.22,95,false),[255,255,255]);
 assert.notDeepEqual(foot,m17WallPatina(-31,.22,-45,true));
 const g=new T.BoxGeometry(1,4,1);g.translate(-145,2,95);
 assert.equal(applyM17FacadePatina(T,g,'Pierre bloc AEGIS'),true);
 assert.equal(g.attributes.color.normalized,true);
 assert.equal(g.attributes.color.count,g.attributes.position.count);
 g.dispose();
});
