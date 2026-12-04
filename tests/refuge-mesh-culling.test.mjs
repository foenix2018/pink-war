import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {sectorizeRefugeGeometry} from '../dist/refuge-mesh-culling.js';

function mesh(){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([
  1,0,1, 2,0,1, 1,1,1, 13,0,1, 14,0,1, 13,1,1, -8,0,-8,-7,0,-8,-8,1,-8
 ],3));
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(27).fill(.7),3));
 g.setAttribute('uv1',new T.Float32BufferAttribute(new Float32Array(18).fill(.2),2));
 const ix=[];for(let i=0;i<80;i++)ix.push(0,1,2,3,4,5,6,7,8);
 g.setIndex(ix);return g;
}
test('mobile sectors keep every indexed triangle and share authored attributes',()=>{
 const g=mesh(),parts=sectorizeRefugeGeometry(T,g,{span:6,minTriangles:1});
 assert.equal(parts.length,3);
 const original=Array.from(g.index.array);
 const triangleKeys=arr=>Array.from({length:arr.length/3},(_,i)=>arr.slice(i*3,i*3+3).join()).sort();
 const rebuilt=parts.flatMap(p=>Array.from(p.index.array));
 assert.deepEqual(triangleKeys(original),triangleKeys(rebuilt));
 for(const p of parts){
  for(const name of Object.keys(g.attributes))assert.strictEqual(p.attributes[name],g.attributes[name]);
  for(const i of p.index.array){
   const point=new T.Vector3().fromBufferAttribute(g.attributes.position,i);
   assert.ok(p.boundingBox.containsPoint(point));assert.ok(p.boundingSphere.distanceToPoint(point)<1e-6);
  }
  assert.ok(p.boundingBox.max.x-p.boundingBox.min.x<=1);
 }
});
test('partition ignores existing material groups, small meshes and excessive splits',()=>{
 const g=mesh();
 assert.equal(sectorizeRefugeGeometry(T,g),null);
 assert.equal(sectorizeRefugeGeometry(T,g,{minTriangles:1,maxParts:2}),null);
 g.addGroup(0,g.index.count,0);
 assert.equal(sectorizeRefugeGeometry(T,g,{minTriangles:1}),null);
});

test('mobile door frustum changes only draw counts, not the physical leaves or panels',async t=>{
 const document=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(target,key)=>target[key]||(()=>{})})})};
 t.after(()=>{if(document===undefined)delete globalThis.document;else globalThis.document=document;});
 const {createHideoutDoors}=await import('../dist/hideout-doors.js');
 const materials=new Map(['Verre dépoli des portes','Métal brossé','Cuir et joints'].map(n=>[n,new T.MeshStandardMaterial()]));
 const layout={doors:[{id:'d',name:'Porte test',x:0,z:0,axis:'z',width:2.1,manual:true}]};
 const doors=createHideoutDoors(layout,materials,{low:true});
 const camera=new T.PerspectiveCamera(60,1,.05,30);
 camera.position.set(0,1.3,4);camera.lookAt(0,1.3,0);
 const parts=doors.root.children.filter(o=>o.isInstancedMesh);
 doors.applyDoorCamera(camera);
 assert.deepEqual(parts.map(m=>m.count),[2,2,2,2,4,4]);
 doors.open('d');doors.update(.1,{x:0,z:1,elevation:0});
 const leaves=structuredClone(doors.colliders),state=doors.snapshot();
 camera.lookAt(0,1.3,8);doors.applyDoorCamera(camera);
 assert.deepEqual(parts.map(m=>m.count),[0,0,0,0,0,0]);
 assert.deepEqual(doors.colliders,leaves);assert.deepEqual(doors.snapshot(),state);
 doors.applyDoorCamera(null);assert.deepEqual(parts.map(m=>m.count),[2,2,2,2,4,4]);
 doors.dispose();
});
