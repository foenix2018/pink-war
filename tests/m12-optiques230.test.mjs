import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.module.min.js';
import {DOME_EMITTERS,buildCollisions,walkSurfaces} from '../dist/m12-layout.js';
import {resonanceOpticPoses} from '../dist/m12-optiques-v230.js';
const poses=resonanceOpticPoses(DOME_EMITTERS);
test('The four projectors keep their deck points and tip toward the center in every quadrant',()=>{
 assert.equal(poses.length,4);
 for(const [i,{x,y,z,yaw}] of poses.entries()){
  assert.deepEqual([x,z],DOME_EMITTERS[i]);
  assert.ok(walkSurfaces(x,z).some(s=>s.id==='resonance'&&s.height===y));
  const arm=new T.Vector3(0,1,0).applyEuler(new T.Euler(.72,yaw,0,'YXZ'));
  const bearing=new T.Vector3(5-x,0,-44-z).normalize();
  assert.ok(arm.dot(bearing)>.65 && arm.y>.74);
  const colliders=buildCollisions().filter(c=>Math.abs(c.x-x)<.4&&Math.abs(c.z-z)<.4);
  assert.deepEqual(colliders.map(c=>[c.kind,c.y,c.hx,c.hz,c.height]),[['émetteur de résonance',y,.42,.42,.52]]);
 }
});
function meshFromArchive(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit230/optiques-resonance-v230'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n)),raw=28+n;
 const p=j.meshes.flatMap(m=>m.primitives),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
 let triangles=0;
 const meshes=p.map(({attributes,indices})=>{
  const av=j.accessors[attributes.POSITION],pv=j.bufferViews[av.bufferView],pos=[];
  for(let i=0;i<av.count;i++){
   const o=raw+(pv.byteOffset??0)+(av.byteOffset??0)+i*(pv.byteStride??12);
   const v=[b.readFloatLE(o),b.readFloatLE(o+4),b.readFloatLE(o+8)];pos.push(...v);
   assert.ok(Math.hypot(v[0],v[2])<.43&&v[1]>=0&&v[1]<.73,v.toString());
  }
  const ai=j.accessors[indices],iv=j.bufferViews[ai.bufferView],idx=[],stride=ai.componentType===5125?4:2;
  for(let i=0;i<ai.count;i++){const o=raw+(iv.byteOffset??0)+(ai.byteOffset??0)+i*stride;idx.push(stride===4?b.readUInt32LE(o):b.readUInt16LE(o));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);triangles+=idx.length/3;
  return new T.Mesh(g,mat);
 });
 return {meshes,triangles,bytes:gz.length};
}
test('Both materials and geometries leave the illuminated lens aperture physically open',()=>{
 const center=new T.Vector3(0,.57,0),d=new T.Vector3(0,Math.cos(.72),Math.sin(.72)),side=new T.Vector3(0,-d.z,d.y);
 for(const p of [meshFromArchive(''),meshFromArchive('-compact')]){
  assert.equal(p.meshes.length,3);
  for(let i=0;i<16;i++){
   const a=i/16*2*Math.PI;
   const o=center.clone().addScaledVector(d,.079).addScaledVector(side,.115*Math.sin(a));o.x+=.115*Math.cos(a);
   const ray=new T.Raycaster(o,d.clone().negate(),.001,.059);
   assert.equal(ray.intersectObjects(p.meshes,false).length,0,'rim does not cover the lit disc');
  }
 }
 const full=meshFromArchive(''),low=meshFromArchive('-compact');
 assert.equal(low.triangles,220);
 assert.equal(4*6*40-4*low.triangles,80);
 assert.ok(low.bytes<full.bytes*.72);
});
