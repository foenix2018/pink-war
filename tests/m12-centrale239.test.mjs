import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {OPTICS_INSTALLATION_238 as blocks,OPTICS_CALIBRATION_238 as sources,OPTICS_FOCUS_238 as focus,OPTICS_SCREEN_238 as panel} from '../dist/m12-optique-plan-v238.js';
function asset(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit239/centrale-synchro-x239'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 const material=new T.MeshBasicMaterial({side:T.DoubleSide});
 const arr=(i)=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],w=({SCALAR:1,VEC3:3})[a.type],bytes=({5126:4,5125:4,5123:2,5121:1})[a.componentType],f=({5126:'readFloatLE',5125:'readUInt32LE',5123:'readUInt16LE',5121:'readUInt8'})[a.componentType],start=28+n+(v.byteOffset??0)+(a.byteOffset??0);
  return Array.from({length:a.count*w},(_,i)=>b[f](start+Math.floor(i/w)*(v.byteStride??w*bytes)+(i%w)*bytes));};
 const objects=ps.map(p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr(p.attributes.POSITION),3));g.setIndex(arr(p.indices));return new T.Mesh(g,material);});
 return {j,ps,objects,material,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length,dispose(){for(const o of objects)o.geometry.dispose();material.dispose();}};
}
function hit(a,p,d,f){
 return new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,f).intersectObjects(a.objects,false);
}
test('Detailed full and lightweight meshes preserve the authored footprint and unroofed height',()=>{
 const full=asset(''),lite=asset('-compact');
 assert.equal(full.ps.length,7);assert.equal(lite.ps.length,2);
 assert.ok(full.tri>8800);assert.ok(lite.tri<7000);
 assert.ok(full.tri-lite.tri>2400);assert.ok(lite.bytes<.70*full.bytes);
 for(const a of [full,lite]){
  for(const p of a.ps.map(p=>a.j.accessors[p.attributes.POSITION])){
   assert.ok(p.min[0]>=12.33&&p.max[0]<16.84&&p.min[1]>=16&&p.max[1]<20.21&&p.min[2]>=-48.48&&p.max[2]<-44.13,JSON.stringify(p));
  }
  a.dispose();
 }
});
test('The new desk really has a free footwell, while its display is attached',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(hit(a,[13.89,16.75,panel.z],[1,0,0],1.61).length,0);
  const hits=hit(a,[13.89,panel.y,panel.z],[1,0,0],.46);
  assert.ok(hits.length&&hits[0].point.x>panel.x&&hits[0].point.x-panel.x<.03);
  a.dispose();
 }
});
test('The recessed optics have physical bezels and an uninterrupted line toward the existing calibration point',()=>{
 for(const a of [asset(''),asset('-compact')]){
  for(const src of sources){
   const toward=new T.Vector3(...focus).sub(new T.Vector3(...src)).normalize().toArray();
   const front=hit(a,src,toward,7.40);
   assert.equal(front.filter(x=>x.distance>.008).length,0);
   const from=src.map((x,j)=>x+toward[j]*.30),back=toward.map(x=>-x);
   const nested=hit(a,from,back,.51);
   assert.ok(nested.length,nested.length+' lens geometry');
  }
  a.dispose();
 }
});
