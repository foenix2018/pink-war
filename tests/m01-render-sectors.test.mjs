import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {splitM01RenderSectors} from '../dist/m01-render-sectors.js';
test('opaque Vesper sectors preserve indexed/interleaved faces and cull the off-camera block',()=>{
 const all=[],idx=[];
 for(const x of [-76,7,92])for(let i=0;i<100;i++){
  const y=i/25,base=all.length/7;
  all.push(x,y,0,0,0,1,.75,x+1,y,0,0,0,1,.5,x,y+1,0,0,0,1,.25);
  idx.push(base,base+1,base+2);
 }
 const bt=new T.InterleavedBuffer(new Float32Array(all),7),g=new T.BufferGeometry();
 for(const [name,size,offset] of [['position',3,0],['normal',3,3],['uv',1,6]])g.setAttribute(name,new T.InterleavedBufferAttribute(bt,size,offset));
 g.setIndex(idx);
 const chunks=splitM01RenderSectors(T,g,{minimum:1});
 assert.equal(chunks.length,3);
 assert.deepEqual(chunks.map(x=>x.index.count),[300,300,300]);
 assert.deepEqual(chunks.map(x=>x.attributes.uv.array[0]),[.75,.75,.75]);
 const camera=new T.PerspectiveCamera(50,1,.1,100);camera.position.set(7,1,7);camera.lookAt(7,1,0);camera.updateMatrixWorld();
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 assert.deepEqual(chunks.map(x=>frustum.intersectsSphere(x.boundingSphere)),[false,true,false]);
 assert.equal(splitM01RenderSectors(T,g)[0],g,'small batches avoid extra draw calls');
});
