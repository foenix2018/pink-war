import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {extensionObstacles,roomAt} from '../dist/m02-extension-layout.js';
import {attachM02RadioBenchKit} from '../dist/m02-radio-bench-kit.js';
test('radio desk accessories remain on the existing console and within six static batches',()=>{
 const o=extensionObstacles().find(o=>o.kind==='console'&&roomAt(o.x,o.z)==='radio');
 assert.ok(o);
 const scene=new T.Scene(),M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 assert.deepEqual(attachM02RadioBenchKit(T,scene,o,M,{low:true}),{groups:3,batches:6});
 const b=new T.Box3().setFromObject(scene);
 assert.ok(b.min.x>o.x-o.hx&&b.max.x<o.x+o.hx);
 assert.ok(b.min.z>o.z-o.hz&&b.max.z<o.z+o.hz);
 assert.ok(b.min.y>o.height-.021&&b.max.y<o.height+.12);
});
