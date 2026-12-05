import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {extensionObstacles} from '../dist/m02-extension-layout.js';
import {createM02MarketNooks,MARKET_NOOKS} from '../dist/m02-market-nooks.js';
test('the three market objects have an existing host and stay within the footprint',()=>{
 const scene=new T.Scene(),M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 const r=createM02MarketNooks(T,scene,M,{low:true});
 assert.deepEqual(Object.keys(r),['ecole','etal','citerne']);
 const obstacles=extensionObstacles();
 for(const [id,count] of Object.entries(r)){
  assert.ok(count>=3&&count<=5,id);
  const target=scene.children.find(o=>o.name.endsWith('/ '+id)),pos=MARKET_NOOKS[id];
  const host=obstacles.find(o=>o.x===pos.x&&o.z===pos.z&&['school','stall','tank'].includes(o.kind));assert.ok(host,id);
  const b=new T.Box3().setFromObject(target);
  assert.ok(b.min.x>host.x-host.hx&&b.max.x<host.x+host.hx,id);
  assert.ok(b.min.z>host.z-host.hz&&b.max.z<host.z+host.hz,id);
  assert.ok(b.min.y>.25&&b.max.y<host.height+.33,id);
 }
});
