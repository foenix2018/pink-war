import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachM07Weeds,planM07Weeds,WEEDS_SOURCE} from '../dist/m07-weeds.js';
import {PATH,PATH_EAST,terrainHeight,riverInfo,waterAt} from '../dist/foret.js';
const seg=(x,z,path)=>Math.min(...path.slice(1).map(([bx,bz],i)=>{
 const [ax,az]=path[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-ax-t*dx,z-az-t*dz);
}));
const path=(x,z)=>Math.min(seg(x,z,PATH),seg(x,z,PATH_EAST));
const settings={terrain:terrainHeight,path,river:riverInfo,water:waterAt,allowed:()=>true};
test('mature geometry comes from pinned WeedsJS and fits the compressed budget',async()=>{
 const b=await readFile(new URL('../dist/assets/m07-weeds/primeval.json.gz',import.meta.url));
 assert.ok(b.length<225000);const m=JSON.parse(gunzipSync(b));assert.equal(m.source,WEEDS_SOURCE);assert.equal(m.maturity,.39);
 assert.deepEqual(Object.keys(m.species),['ostrichFern','bracken','butterbur','giantHorsetail','hartsTongue','royalFern','sedge']);
 for(const v of Object.values(m.species)){assert.ok(v.triangles>=140);assert.ok(v.bounds.max[1]>.40);}
});
test('patches are deterministic, avoid the footpath and seat roots on real N7 terrain',()=>{
 const full=planM07Weeds(settings),low=planM07Weeds({...settings,low:true});
 assert.deepEqual(full,planM07Weeds(settings));
 assert.ok(full.flatMap(g=>g.plants).length>20);
 assert.ok(low.flatMap(g=>g.plants).length<full.flatMap(g=>g.plants).length);
 for(const g of low)assert.ok(g.plants.length<=6);
 for(const g of full)for(const p of g.plants){
  assert.ok(path(p.x,p.z)>2.50);assert.ok(Math.abs(terrainHeight(p.x,p.z)-p.y-.021)<1e-6);
  if(g.id==='rive'||g.id==='cascade')assert.ok(p.y>waterAt(p.x,p.z)+.15);
 }
});
test('visual plant data load without a WebGPU dependency, shared and gently animated near the eye',async()=>{
 const native=globalThis.fetch;
 globalThis.fetch=async url=>{
  const u=new URL(url);u.search='';return new Response(await readFile(u));
 };
 try{
  const result=attachM07Weeds(T,new T.Scene(),planM07Weeds({...settings,low:true}),{low:true});
  assert.ok(await result.ready,result.stats().error);
  assert.ok(result.stats().plants>12);
  for(const mesh of result.group.children)assert.ok(mesh.isInstancedMesh&&mesh.geometry.attributes.color.normalized);
  const a={},m=result.group.children[0],M=new T.Matrix4();m.getMatrixAt(0,M);a.before=M.toArray();
  result.update(1.7,{position:m.boundingSphere.center});m.getMatrixAt(0,M);
  assert.notDeepEqual(a.before,M.toArray());assert.equal(a.before[12],M.elements[12]);assert.equal(a.before[13],M.elements[13]);assert.equal(a.before[14],M.elements[14]);
 }finally{globalThis.fetch=native;}
});
