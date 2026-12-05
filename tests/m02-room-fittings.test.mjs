import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M02_DORMITORIES} from '../dist/rigid-civil-buildings.js';
import {extensionObstacles,roomAt} from '../dist/m02-extension-layout.js';
import {m02RoomsFixtures,m02FittingFor,N02_FITTING_HOSTS} from '../dist/m02-room-fittings.js';
test('each low-profile room kit is anchored to the canonical fixture/layout and uses ≤9 static batches',()=>{
 const scene=new T.Scene(),M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 const art=m02RoomsFixtures(T,scene,M,{low:true});
 for(const key of Object.keys(N02_FITTING_HOSTS)){
   const o=extensionObstacles().find(o=>m02FittingFor(o)===key);assert.ok(o,key);
   assert.equal(roomAt(o.x,o.z),key);
   const count=art.onHost(key);assert.ok(count>0&&count<=9,key);
   const g=scene.children.at(-1),b=new T.Box3().setFromObject(g);
   assert.ok(b.min.x>=o.x-o.hx-.06&&b.max.x<=o.x+o.hx+.06,key);
   assert.ok(b.min.z>=o.z-o.hz-.03&&b.max.z<=o.z+o.hz+.03,key);
   assert.ok(b.min.y>.60&&b.max.y<1.83,key);
 }
 assert.deepEqual(Object.keys(art.wallFittings()),['couloir','monte-charge']);
 assert.deepEqual(Object.keys(art.dormitories()),M02_DORMITORIES.map(d=>d.id));
});
