import test from 'node:test';
import assert from 'node:assert/strict';
import {M07_WRECK_POSE,compactM07Vestiges} from '../dist/m07-court-wreck.js';
import {WRECK_MESH} from '../dist/m07-court-wreck-mesh.js';

test('wreck is static and remains within the original recovery court bounds',()=>{
 assert.deepEqual(M07_WRECK_POSE,{x:40,z:24,hx:1.6,hz:1.3,ry:.7});
 const {position,normal,color,index}=WRECK_MESH;
 assert.equal(position.length,normal.length);assert.equal(position.length,color.length);
 assert.equal(index.length%3,0);assert.ok(index.every(i=>i>=0&&i<position.length/3));
 for(let i=0;i<position.length;i+=3){
  assert.ok(Math.abs(position[i])<M07_WRECK_POSE.hx);
  assert.ok(Math.abs(position[i+2])<M07_WRECK_POSE.hz);
  assert.ok(Math.abs(Math.hypot(...normal.slice(i,i+3))-1)<.00015);
 }
});
test('vestige normals and colours preserve precision with smaller buffers',()=>{
 class BufferAttribute{constructor(array,itemSize,normalized){Object.assign(this,{array,itemSize,normalized});}}
 const normal=[-1,.013,.21],color=[.03,.15,.82];
 const attributes={normal:{array:normal,itemSize:3},color:{array:color,itemSize:3}};
 compactM07Vestiges({BufferAttribute},{getAttribute:n=>attributes[n],setAttribute:(n,a)=>attributes[n]=a});
 assert.ok(attributes.normal.normalized&&attributes.color.normalized);
 assert.equal(attributes.normal.array.byteLength+attributes.color.array.byteLength,9);
 assert.ok(normal.every((n,i)=>Math.abs(n-attributes.normal.array[i]/32767)<=.5/32767));
 assert.ok(color.every((n,i)=>Math.abs(n-attributes.color.array[i]/255)<=.5/255));
});
