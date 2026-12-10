import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TANKS} from '../dist/m13-layout.js';
import {ROCKETBOX_URL,ROCKETBOX_NAMES,attachM13Rocketbox} from '../dist/m13-rocketbox.js';
import {M13_HUMAN_CAST_URL} from '../dist/m13-human-cast.js';

test('three distinctly licensed Rocketbox models stay within the mobile geometry and texture budget',()=>{
 const packed=readFileSync(ROCKETBOX_URL),data=gunzipSync(packed);
 assert.ok(packed.length<650000);
 const glb=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString());
 assert.deepEqual(glb.nodes.map(n=>n.name).sort(),[...ROCKETBOX_NAMES].sort());
 assert.equal(glb.images.length,3);assert.ok(glb.images.every(i=>i.mimeType==='image/webp'));
 assert.equal(glb.animations?.length??0,0);
 for(const mesh of glb.meshes){
  assert.equal(mesh.primitives.length,1);
  const p=mesh.primitives[0],a=glb.accessors[p.attributes.POSITION];
  assert.ok(a.min[1]>=-.001&&a.max[1]>=1.68-.001&&a.max[1]<=1.82);
  assert.ok(a.max[0]-a.min[0]<.95&&a.max[2]-a.min[2]<.6);
  assert.ok(glb.accessors[p.indices].count/3<5200);
 }
 assert.match(readFileSync(new URL('../dist/assets/m13/LICENSE-Rocketbox-MIT.md',import.meta.url),'utf8'),/Copyright \(c\) 2020 Microsoft/);
});
test('failed Rocketbox fetch keeps the original story visibility and alternate cast',async()=>{
 const source=readFileSync(M13_HUMAN_CAST_URL),g=new T.BoxGeometry(),m=new T.MeshStandardMaterial();
 const people=TANKS.map(t=>{const o=new T.Mesh(g,m);o.position.y=t.y+.85;o.visible=t.id.startsWith('bio-');return {id:t.id,o};});
 const a=attachM13Rocketbox(T,people,{fetchImpl:async url=>url===M13_HUMAN_CAST_URL?new Response(source):new Response(null,{status:404})});
 assert.equal(await a.ready,false); assert.equal(a.stats().mode,'blender-humains');assert.equal(people.filter(p=>p.o.visible).length,4);
 a.dispose();g.dispose();m.dispose();
});
