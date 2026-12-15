import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {AEGIS_VARIANTS,AEGIS_DISH_SIGN,createAegisDish} from '../dist/m08-aegis-dish.js';
import {buildCollisions,DOORS,INTERACTIONS} from '../dist/m08-layout.js';
const asset=file=>new URL('../dist/assets/m08/models/'+file,import.meta.url);
const mats=Object.fromEntries(['aegisBase','aegisGunmetal','aegisSteel','aegisFace','aegisFacet','aegisSeal','aegisCyan'].map(k=>[k,new T.MeshStandardMaterial({name:k})]));

test('both Blender LODs have a solid concave reflector and fit the original rooftop footprint',async()=>{
 let last=0;
 for(const [name,v] of Object.entries(AEGIS_VARIANTS)){
  const compressed=await readFile(asset(v.file)),b=gunzipSync(compressed),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),m=parsePWM(T,ab);
  assert.equal(b.length,v.bytes);
  assert(compressed.length<(name==='compact'?90000:220000));
  assert(m.triangles>last&&m.triangles<(name==='compact'?8000:19500));last=m.triangles;
  assert(m.primitives.some(p=>p.material==='aegisFace'&&p.triangles>500));
  assert(m.primitives.some(p=>p.material==='aegisFacet'&&p.triangles>200));
  assert(m.min[0]>=-2.2&&m.max[0]<=2.2&&m.min[2]>=-2.2&&m.max[2]<=2.2);
  assert(Math.abs(m.min[1])<.001&&m.max[1]<4.2);
  for(const p of m.primitives){assert(p.geometry.attributes.normal.array.every(Number.isFinite));p.geometry.dispose();}
 }
});
test('runtime swaps the temporary solid dish only on success and keeps a recognizable dish if fetching fails',async()=>{
 const root=new T.Group(),pose={x:90,y:6,z:-88};
 const loaded=createAegisDish(T,root,pose,{low:true,M:mats,fetchImpl:async url=>new Response(await readFile(asset(url.pathname.split('/').at(-1))))});
 await loaded.ready;assert.equal(loaded.stats().ready,true);
 assert.equal(loaded.stats().materials,7);assert.equal(root.children.length,1);assert.equal(root.children[0].children.length,7);
 loaded.dispose();assert.equal(root.children.length,0);
 const old=console.warn;console.warn=()=>{};
 try{
  const fallback=createAegisDish(T,root,pose,{low:false,M:mats,fetchImpl:async()=>new Response('',{status:404})});
  await fallback.ready;assert.equal(fallback.stats().fallback,true);assert(root.children[0].getObjectByProperty('type','Mesh'));
  fallback.dispose();assert.equal(root.children.length,0);
 }finally{console.warn=old;}
});
test('the antenna, panel and mission keep their measured placements',()=>{
 const d=buildCollisions({open:DOORS.map(d=>d.id)}).find(o=>o.kind==='dish');
 assert.deepEqual([d.x,d.y,d.z,d.hx,d.hz],[90,6,-88,2.2,2.2]);
 assert.deepEqual([AEGIS_DISH_SIGN.x,AEGIS_DISH_SIGN.z],[89.50,-86.475]);
 const t=INTERACTIONS.find(i=>i.id==='transmission');assert.deepEqual([t.x,t.y,t.z],[88,6,-82]);
});
